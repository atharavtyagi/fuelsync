const Transaction = require('../models/Transaction');
const User = require('../models/User');
const Notification = require('../models/Notification');
const Redemption = require('../models/Redemption');
const Settings = require('../models/Settings');
const notify = require('../utils/notifyUser');
const Shift = require('../models/Shift');
const Invoice = require('../models/Invoice');
const Pump = require('../models/Pump');
const { logAction } = require('../utils/auditLogger');

// ─── ADD TRANSACTION ──────────────────────────────────────────────────────────
// @route   POST /api/transactions
const addTransaction = async (req, res) => {
    const { userId, fuelType, liters, amount, isDoublePoints, redeemedPoints } = req.body;
    const pumpId = req.user.pumpId;

    try {
        const user = await User.findOne({ _id: userId, pumpId });
        if (!user) {
            return res.status(404).json({ message: 'Customer not found in this pump' });
        }

        // Validate Redemption
        if (redeemedPoints > 0) {
            const approvedRedemptions = await Redemption.find({
                userId,
                pumpId,
                status: 'approved',
                remainingAmount: { $gt: 0 }
            }).sort({ requestDate: 1 });

            const availableBalance = approvedRedemptions.reduce((sum, item) => sum + (item.remainingAmount || 0), 0);

            if (availableBalance < redeemedPoints) {
                return res.status(400).json({ message: 'Insufficient approved redemption credit' });
            }

            let remainingToDeduct = redeemedPoints;
            for (const redemption of approvedRedemptions) {
                if (remainingToDeduct <= 0) break;
                const deduction = Math.min(redemption.remainingAmount, remainingToDeduct);
                redemption.remainingAmount -= deduction;
                remainingToDeduct -= deduction;
                await redemption.save();
            }
        }

        // ── Loyalty Config ────────────────────────────────────────────────
        // Load pump settings to check if this fuel type is eligible for points
        const settings = await Settings.findOne({ pumpId });
        const loyalty = settings?.loyalty;
        const loyaltyEnabled = loyalty?.enabled !== false; // default true
        const eligibleFuels  = loyalty?.eligibleFuelTypes || []; // empty = all eligible
        const fuelEligible   = loyaltyEnabled && (
            eligibleFuels.length === 0 || eligibleFuels.includes(fuelType)
        );

        // Calculate Points Earned
        let pointsEarned = 0;
        if (fuelEligible) {
            const systemType = loyalty?.pointsSystemType || 'currency';

            if (systemType === 'volume') {
                const fuelRatesVolume = loyalty?.fuelRatesVolume || new Map();
                const fuelSpecificRateVolume = typeof fuelRatesVolume.get === 'function'
                    ? fuelRatesVolume.get(fuelType)
                    : fuelRatesVolume[fuelType];

                if (fuelSpecificRateVolume !== undefined && fuelSpecificRateVolume !== null && fuelSpecificRateVolume !== '') {
                    pointsEarned = liters * Number(fuelSpecificRateVolume);
                } else {
                    const pointsPerLitre = loyalty?.pointsPerLitre ?? 1;
                    pointsEarned = liters * pointsPerLitre;
                }
            } else {
                // Default: currency mode
                const fuelRates = loyalty?.fuelRates || new Map();
                const fuelSpecificRate = typeof fuelRates.get === 'function' ? fuelRates.get(fuelType) : fuelRates[fuelType];
                
                if (fuelSpecificRate !== undefined && fuelSpecificRate !== null && fuelSpecificRate !== '') {
                    pointsEarned = amount * (Number(fuelSpecificRate) / 100);
                } else {
                    const pointsUnit = loyalty?.pointsPerUnit || settings?.general?.pointsPerUnit || 100;
                    pointsEarned = amount / pointsUnit;
                }
            }
            
            // Round to 2 decimal places to prevent float precision issues
            pointsEarned = Math.round(pointsEarned * 100) / 100;
            
            if (isDoublePoints === true || isDoublePoints === 'true') {
                pointsEarned *= 2;
                pointsEarned = Math.round(pointsEarned * 100) / 100;
            }
        }

        const transaction = await Transaction.create({
            pumpId,
            userId,
            fuelType,
            liters,
            amount,
            pointsEarned,
            isDoublePoints: isDoublePoints || false,
            redeemedPoints: redeemedPoints || 0,
            createdBy: req.user._id
        });

        user.points += pointsEarned;

        // Update Shift metrics if created by a staff member
        if (req.user.role === 'staff') {
            try {
                const activeShift = await Shift.findOne({ userId: req.user._id, isActive: true });
                if (activeShift) {
                    activeShift.transactionsCount += 1;
                    activeShift.revenueGenerated += Number(amount) || 0;
                    if (redeemedPoints > 0) {
                        activeShift.rewardsProcessed += 1;
                    }
                    await activeShift.save();
                }
            } catch (shiftErr) {
                console.error('Failed to update shift stats:', shiftErr);
            }
        }

        // Check and update pending referrals where this user is the referred customer
        try {
            const Referral = require('../models/Referral');
            
            // Check if a Referral record exists for this referred customer. If not, and they have a referrer, create a pending Referral record.
            const refExists = await Referral.exists({ pumpId, referredId: userId });
            if (!refExists && user.referredBy && !user.isReferralRewardClaimed) {
                let bonusPoints = 500;
                let referralMinLiters = 0;
                let referralMinAmount = 0;
                if (settings && settings.loyalty) {
                    if (settings.loyalty.referralBonusPoints !== undefined) {
                        bonusPoints = settings.loyalty.referralBonusPoints;
                    }
                    if (settings.loyalty.referralMinLiters !== undefined) {
                        referralMinLiters = settings.loyalty.referralMinLiters;
                    }
                    if (settings.loyalty.referralMinAmount !== undefined) {
                        referralMinAmount = settings.loyalty.referralMinAmount;
                    }
                }
                
                await Referral.create({
                    pumpId,
                    referrerId: user.referredBy,
                    referredId: userId,
                    points: bonusPoints,
                    requiredLiters: referralMinLiters,
                    accumulatedLiters: 0,
                    requiredAmount: referralMinAmount,
                    accumulatedAmount: 0,
                    status: 'pending'
                });

                user.isReferralRewardClaimed = true;
            }

            const pendingReferrals = await Referral.find({
                pumpId,
                referredId: userId,
                status: 'pending'
            });

            for (const refRecord of pendingReferrals) {
                refRecord.accumulatedLiters += Number(liters);
                refRecord.accumulatedAmount += Number(amount);

                const meetsLiters = refRecord.requiredLiters <= 0 || refRecord.accumulatedLiters >= refRecord.requiredLiters;
                const meetsAmount = refRecord.requiredAmount <= 0 || refRecord.accumulatedAmount >= refRecord.requiredAmount;

                if (meetsLiters && meetsAmount) {
                    // Atomic update to mark completed and avoid concurrent double-crediting
                    const updatedRef = await Referral.findOneAndUpdate(
                        { _id: refRecord._id, status: 'pending' },
                        { 
                            $set: { 
                                status: 'completed', 
                                accumulatedLiters: refRecord.accumulatedLiters, 
                                accumulatedAmount: refRecord.accumulatedAmount 
                            } 
                        },
                        { new: true }
                    );

                    if (!updatedRef) {
                        continue; // Already processed by another concurrent request
                    }
                    
                    // Credit points to referrer
                    const referrer = await User.findById(refRecord.referrerId);
                    if (referrer) {
                        referrer.points += refRecord.points;
                        await referrer.save();

                        // Create transaction history entry for referrer
                        await Transaction.create({
                            pumpId,
                            userId: refRecord.referrerId,
                            fuelType: 'Referral Bonus',
                            liters: 0,
                            amount: 0,
                            pointsEarned: refRecord.points,
                            date: new Date()
                        });

                        // Notify referrer
                        await notify({
                            pumpId,
                            userId: refRecord.referrerId,
                            title: '🎉 Referral Bonus Earned!',
                            message: `You earned ${refRecord.points} bonus points for referring ${user.name}!`,
                            type: 'success',
                            category: 'points',
                            link: '/customer/transactions'
                        });
                    }
                } else {
                    await refRecord.save();
                }
            }
        } catch (err) {
            console.error('Failed to process pending referrals on transaction:', err);
        }

        // Fallback handled above by pre-creating pending Referral records

        await user.save();

        // Notify customer — tailor message based on whether they earned points
        const notifMsg = fuelEligible
            ? `You spent ₹${amount.toLocaleString('en-IN')} on ${fuelType} and earned ${pointsEarned} pts!${ redeemedPoints > 0 ? ` (Redeemed: ${redeemedPoints} pts)` : '' }`
            : `You spent ₹${amount.toLocaleString('en-IN')} on ${fuelType}. Loyalty points are not enabled for ${fuelType} at this pump.`;

        await notify({
            pumpId,
            userId,
            title: fuelEligible ? 'Transaction Recorded' : 'Transaction Recorded (No Points)',
            message: notifMsg,
            type: 'success',
            category: 'transaction',
            link: '/customer/transactions'
        });

        // Notify owner about the transaction
        const owner = await User.findOne({ pumpId, role: 'owner' });
        if (owner) {
            await notify({
                pumpId,
                userId: owner._id,
                title: 'New Transaction',
                message: `${user.name} refuelled ₹${amount.toLocaleString('en-IN')} of ${fuelType} (${liters}L).`,
                type: 'info',
                category: 'transaction',
                link: '/transactions'
            });
        }

        // Generate Invoice dynamically upon transaction creation (Indian fuel station style, no separate tax)
        let invoice = null;
        try {
            const pump = await Pump.findById(pumpId);
            const pumpSlug = pump?.slug || 'pump';
            const dateStr = new Date(transaction.date || new Date()).toISOString().slice(0, 10).replace(/-/g, '');
            const count = await Invoice.countDocuments({ pumpId });
            const invoiceNumber = `INV-${pumpSlug.toUpperCase()}-${dateStr}-${1000 + count + 1}`;
            
            invoice = await Invoice.create({
                invoiceNumber,
                pumpId,
                transactionId: transaction._id,
                customerId: user._id,
                customerName: user.name,
                customerPhone: user.phone || '',
                date: transaction.date || new Date(),
                fuelType,
                liters,
                amount,
                pricePerLiter: liters > 0 ? Math.round((Number(amount) / Number(liters)) * 100) / 100 : 0,
                pointsEarned,
                redeemedPoints: redeemedPoints || 0,
                paymentMethod: (redeemedPoints > 0 && Number(amount) <= 0) ? 'Points' : 'Cash',
                createdBy: req.user._id
            });
        } catch (invErr) {
            console.error('Failed to generate invoice on transaction:', invErr);
        }

        // Log transaction creation action
        await logAction({
            req,
            action: 'TRANSACTION_CREATE',
            details: `Created transaction for ₹${amount} (${liters}L of ${fuelType}) for customer ${user.name}.${invoice ? ` Generated Invoice ${invoice.invoiceNumber}.` : ''}`,
            targetId: transaction._id,
            targetModel: 'Transaction'
        });

        res.status(201).json(transaction);
    } catch (error) {
        console.error('Add Transaction Error:', error);
        res.status(500).json({ message: error.message });
    }
};

// ─── GET USER TRANSACTIONS ────────────────────────────────────────────────────
// @route   GET /api/transactions/user/:userId
const getUserTransactions = async (req, res) => {
    const pumpId = req.user.pumpId;
    try {
        const transactions = await Transaction.find({ userId: req.params.userId, pumpId }).sort({ date: -1 });
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── GET ALL TRANSACTIONS (Admin/Owner/Staff) ─────────────────────────────────
// @route   GET /api/transactions
const getAllTransactions = async (req, res) => {
    const pumpId = req.user.pumpId;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const { createdBy } = req.query;

    try {
        const query = { pumpId };
        if (createdBy) {
            query.createdBy = createdBy;
        }

        const total = await Transaction.countDocuments(query);
        const transactions = await Transaction.find(query)
            .populate('userId', 'name email')
            .populate('createdBy', 'name email role')
            .sort({ date: -1 })
            .skip(skip)
            .limit(limit);

        res.json({
            transactions,
            total,
            page,
            pages: Math.ceil(total / limit)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── GET ANALYTICS ────────────────────────────────────────────────────────────
// @route   GET /api/transactions/analytics
const getAnalytics = async (req, res) => {
    const pumpId = req.user.pumpId;
    try {
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);

        const lastWeekStart = new Date();
        lastWeekStart.setDate(todayStart.getDate() - 6);
        lastWeekStart.setHours(0, 0, 0, 0);

        const startOfToday = todayStart;
        const startOfYesterday = new Date(startOfToday.getTime() - 24 * 60 * 60 * 1000);

        // ─── Today vs Yesterday Calculations ───
        // 1. Sales Trend
        const todaySalesAgg = await Transaction.aggregate([
            { $match: { pumpId: require('mongoose').Types.ObjectId.createFromHexString(pumpId.toString()), date: { $gte: startOfToday } } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        const todaySales = todaySalesAgg[0]?.total || 0;

        const yesterdaySalesAgg = await Transaction.aggregate([
            { $match: { 
                pumpId: require('mongoose').Types.ObjectId.createFromHexString(pumpId.toString()), 
                date: { $gte: startOfYesterday, $lt: startOfToday } 
            } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        const yesterdaySales = yesterdaySalesAgg[0]?.total || 0;

        let revenueTrend = 0;
        if (yesterdaySales > 0) {
            revenueTrend = Math.round(((todaySales - yesterdaySales) / yesterdaySales) * 100);
        } else if (todaySales > 0) {
            revenueTrend = 100;
        }

        // 2. Transactions Count Trend
        const transactionsToday = await Transaction.countDocuments({
            pumpId,
            date: { $gte: startOfToday }
        });

        const transactionsYesterday = await Transaction.countDocuments({
            pumpId,
            date: { $gte: startOfYesterday, $lt: startOfToday }
        });

        let transactionTrend = 0;
        if (transactionsYesterday > 0) {
            transactionTrend = Math.round(((transactionsToday - transactionsYesterday) / transactionsYesterday) * 100);
        } else if (transactionsToday > 0) {
            transactionTrend = 100;
        }

        // 3. New Customers Trend
        const newCustomers = await User.countDocuments({
            pumpId,
            role: 'customer',
            createdAt: { $gte: startOfToday }
        });

        const newCustomersYesterday = await User.countDocuments({
            pumpId,
            role: 'customer',
            createdAt: { $gte: startOfYesterday, $lt: startOfToday }
        });

        let customerTrend = 0;
        if (newCustomersYesterday > 0) {
            customerTrend = Math.round(((newCustomers - newCustomersYesterday) / newCustomersYesterday) * 100);
        } else if (newCustomers > 0) {
            customerTrend = 100;
        }

        // 1. Total Sales & Liters (All time, this pump)
        const totalSalesAgg = await Transaction.aggregate([
            { $match: { pumpId: require('mongoose').Types.ObjectId.createFromHexString(pumpId.toString()) } },
            { $group: { _id: null, total: { $sum: '$amount' }, totalLiters: { $sum: '$liters' } } }
        ]);

        // 2. Total Loyalty Points (This pump's customers)
        const totalPointsAgg = await User.aggregate([
            { $match: { pumpId: require('mongoose').Types.ObjectId.createFromHexString(pumpId.toString()), role: 'customer' } },
            { $group: { _id: null, total: { $sum: '$points' } } }
        ]);

        // 3. Redeemed Value
        const redeemedAgg = await Redemption.aggregate([
            { $match: { pumpId: require('mongoose').Types.ObjectId.createFromHexString(pumpId.toString()), status: 'approved' } },
            { $group: { _id: null, total: { $sum: '$points' } } }
        ]);


        // 6. Total Customers
        const totalCustomers = await User.countDocuments({ pumpId, role: 'customer' });

        // 7. Weekly Sales Chart Data
        const salesByDay = await Transaction.aggregate([
            { $match: { pumpId: require('mongoose').Types.ObjectId.createFromHexString(pumpId.toString()), date: { $gte: lastWeekStart } } },
            {
                $group: {
                    _id: { $dateToString: { format: '%Y-%m-%d', date: '$date', timezone: 'Asia/Kolkata' } },
                    sales: { $sum: '$amount' },
                    liters: { $sum: '$liters' }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const chartData = [];
        for (let i = 0; i <= 6; i++) {
            const d = new Date(lastWeekStart);
            d.setDate(lastWeekStart.getDate() + i);
            const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            const found = salesByDay.find(s => s._id === dateStr);
            chartData.push({
                name: days[d.getDay()],
                sales: found ? found.sales : 0,
                liters: found ? found.liters : 0,
                goal: 5000
            });
        }

        // 8. Fuel Type Breakdown
        const fuelBreakdown = await Transaction.aggregate([
            { $match: { pumpId: require('mongoose').Types.ObjectId.createFromHexString(pumpId.toString()) } },
            { $group: { _id: '$fuelType', total: { $sum: '$amount' }, liters: { $sum: '$liters' }, count: { $sum: 1 } } }
        ]);

        // 9. Top Customers by Points
        const topCustomers = await User.find({ pumpId, role: 'customer' })
            .sort({ points: -1 })
            .limit(5)
            .select('name points email avatar');

        res.json({
            stats: {
                totalSales: totalSalesAgg[0]?.total || 0,
                totalLiters: totalSalesAgg[0]?.totalLiters || 0,
                totalPoints: totalPointsAgg[0]?.total || 0,
                redeemedValue: redeemedAgg[0]?.total || 0,
                transactionsToday,
                todaySales,
                newCustomers,
                totalCustomers,
                revenueTrend,
                customerTrend,
                transactionTrend
            },
            chartData,
            fuelBreakdown,
            topCustomers
        });
    } catch (error) {
        console.error('Analytics Error:', error);
        res.status(500).json({ message: error.message });
    }
};

// ─── UPDATE TRANSACTION ────────────────────────────────────────────────────────
// @route   PUT /api/transactions/:id
const updateTransaction = async (req, res) => {
    const pumpId = req.user.pumpId;
    try {
        const transaction = await Transaction.findOne({ _id: req.params.id, pumpId });
        if (!transaction) {
            return res.status(404).json({ message: 'Transaction not found' });
        }

        // Restrict edits for staff members
        if (req.user.role === 'staff') {
            // Check 1: 15-minute window
            const timeDiff = Date.now() - new Date(transaction.date).getTime();
            if (timeDiff > 15 * 60 * 1000) {
                return res.status(403).json({ message: 'Editing is allowed only within 15 minutes of creation' });
            }

            // Check 2: Active shift check
            const activeShift = await Shift.findOne({ userId: req.user._id, isActive: true });
            if (!activeShift || new Date(transaction.date) < new Date(activeShift.loginTime)) {
                return res.status(403).json({ message: 'Editing is allowed only until the end of the shift the transaction was created in' });
            }
        }

        const user = await User.findById(transaction.userId);
        if (user) {
            user.points -= transaction.pointsEarned;
            if (transaction.redeemedPoints) user.points += transaction.redeemedPoints;
        }

        const oldAmount = transaction.amount;

        transaction.fuelType = req.body.fuelType || transaction.fuelType;
        transaction.liters = req.body.liters || transaction.liters;
        transaction.amount = req.body.amount || transaction.amount;

        if (req.body.isDoublePoints !== undefined) transaction.isDoublePoints = req.body.isDoublePoints;

        // Apply difference to Shift metrics if edited by staff
        if (req.user.role === 'staff') {
            try {
                const activeShift = await Shift.findOne({ userId: req.user._id, isActive: true });
                if (activeShift) {
                    const diffAmount = (Number(req.body.amount) || transaction.amount) - oldAmount;
                    activeShift.revenueGenerated += diffAmount;
                    await activeShift.save();
                }
            } catch (err) {
                console.error('Failed to update shift stats on edit:', err);
            }
        }

        let newPoints = Math.floor(transaction.amount / 100);
        if (transaction.isDoublePoints) newPoints *= 2;
        transaction.pointsEarned = newPoints;

        if (user) {
            user.points += newPoints;
            await user.save();
        }

        const updatedTransaction = await transaction.save();

        // Update corresponding Invoice if it exists
        try {
            const invoice = await Invoice.findOne({ transactionId: updatedTransaction._id });
            if (invoice) {
                invoice.fuelType = updatedTransaction.fuelType;
                invoice.liters = updatedTransaction.liters;
                invoice.amount = updatedTransaction.amount;
                invoice.pricePerLiter = updatedTransaction.liters > 0 ? Math.round((Number(updatedTransaction.amount) / Number(updatedTransaction.liters)) * 100) / 100 : 0;
                invoice.pointsEarned = updatedTransaction.pointsEarned;
                invoice.redeemedPoints = updatedTransaction.redeemedPoints;
                await invoice.save();
            }
        } catch (invoiceErr) {
            console.error('Failed to update corresponding invoice:', invoiceErr);
        }

        // Log action
        await logAction({
            req,
            action: 'TRANSACTION_EDIT',
            details: `Edited transaction ID ${updatedTransaction._id}. New Amount: ₹${updatedTransaction.amount}, Fuel: ${updatedTransaction.fuelType}.`,
            targetId: updatedTransaction._id,
            targetModel: 'Transaction'
        });

        res.json(updatedTransaction);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── DELETE TRANSACTION ────────────────────────────────────────────────────────
// @route   DELETE /api/transactions/:id
const deleteTransaction = async (req, res) => {
    const pumpId = req.user.pumpId;
    try {
        const transaction = await Transaction.findOne({ _id: req.params.id, pumpId });
        if (!transaction) {
            return res.status(404).json({ message: 'Transaction not found' });
        }

        const user = await User.findById(transaction.userId);
        if (user) {
            user.points -= transaction.pointsEarned;
            if (user.points < 0) user.points = 0;
            await user.save();
        }

        await transaction.deleteOne();

        // Delete corresponding Invoice if it exists
        try {
            await Invoice.deleteOne({ transactionId: transaction._id });
        } catch (invoiceErr) {
            console.error('Failed to delete corresponding invoice:', invoiceErr);
        }

        // Log action
        await logAction({
            req,
            action: 'TRANSACTION_DELETE',
            details: `Deleted transaction ID ${transaction._id} of amount ₹${transaction.amount} logged by user ${transaction.createdBy}.`,
            targetId: transaction._id,
            targetModel: 'Transaction'
        });

        res.json({ message: 'Transaction removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── GET INVOICE BY TRANSACTION ID ──────────────────────────────────────────────
// @route   GET /api/transactions/invoices/:transactionId
const getInvoiceByTransactionId = async (req, res) => {
    const pumpId = req.user.pumpId;
    try {
        const Invoice = require('../models/Invoice');
        const invoice = await Invoice.findOne({ transactionId: req.params.transactionId, pumpId })
            .populate('customerId', 'name email phone')
            .populate('createdBy', 'name email');
            
        if (!invoice) {
            // Generate dynamically to support backward compatibility for legacy transactions
            const transaction = await Transaction.findOne({ _id: req.params.transactionId, pumpId });
            if (!transaction) {
                return res.status(404).json({ message: 'Transaction or invoice not found' });
            }
            
            const user = await User.findById(transaction.userId);
            if (!user) {
                return res.status(404).json({ message: 'Customer not found' });
            }
            
            const pump = await Pump.findById(pumpId);
            const pumpSlug = pump?.slug || 'pump';
            const dateStr = new Date(transaction.date || transaction.createdAt).toISOString().slice(0, 10).replace(/-/g, '');
            const invoiceNumber = `INV-${pumpSlug.toUpperCase()}-${dateStr}-${transaction._id.toString().slice(-4).toUpperCase()}`;
            
            const newInvoice = await Invoice.create({
                invoiceNumber,
                pumpId,
                transactionId: transaction._id,
                customerId: user._id,
                customerName: user.name,
                customerPhone: user.phone || '',
                date: transaction.date || transaction.createdAt || new Date(),
                fuelType: transaction.fuelType,
                liters: transaction.liters,
                amount: transaction.amount,
                pricePerLiter: transaction.liters > 0 ? Math.round((Number(transaction.amount) / Number(transaction.liters)) * 100) / 100 : 0,
                pointsEarned: transaction.pointsEarned,
                redeemedPoints: transaction.redeemedPoints,
                paymentMethod: transaction.redeemedPoints > 0 ? 'Points' : 'Cash',
                createdBy: transaction.createdBy || req.user._id
            });
            
            const populatedInvoice = await Invoice.findById(newInvoice._id)
                .populate('customerId', 'name email phone')
                .populate('createdBy', 'name email');
                
            return res.json(populatedInvoice);
        }
        
        res.json(invoice);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    addTransaction,
    getUserTransactions,
    getAllTransactions,
    getAnalytics,
    updateTransaction,
    deleteTransaction,
    getInvoiceByTransactionId
};
