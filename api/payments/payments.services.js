const express = require('express');
const router = express.Router();
const db = require('../../db');
router.use(express.json());

// Payments TABLE

//  Payments GET
router.get('/', (req, res) => {
    let payment_id= req.query.payment_id;
    if (!payment_id) {
        return res.status(400).json({ status: 'Error', message: 'payment_id is required' });
    }
    if (payment_id == '%') {
        db.query("SELECT * FROM payments WHERE payment_id LIKE ?", [payment_id], (err, result) => {
            if (err) {
                return res.status(500).json({ status: 'Error', message: err.message });
            }
            res.json(result);
            console.log(result);
        })
    }
    else {
        db.query("SELECT * FROM payments WHERE payment_id = ?", [payment_id], (err, result) => {
            if (err) {
                return res.status(500).json({ "status": 'Error', "message": err.message });
            }
            if (result.length === 0) {
                return res.status(404).json({ status: 'Error', message: `Payment with ID ${payment_id} not found` });
            }
            res.json(result);
            console.log(result);
        });
    }
})
// Payment POST REQUEST
router.post('/', (req, res) => {
    const {appointment_id, payment_method } = req.body;
    if (!appointment_id || !payment_method) {
        return res.status(400).send("All fields are required");
    }
    let sql = "INSERT INTO payments ( appointment_id, payment_method) VALUES (?, ?)";
    let values = [
        appointment_id,
        payment_method
    ];
    db.query(sql, values, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).send("Error completing payment: " + err.message);
        }
        console.log("Payment inserted");
        res.send("Payment added successfully");
    });
});
// DELETE PAYMENT REQUEST
router.delete('/', (req, res) => {
    let payment_id = req.query.payment_id;
    db.query('DELETE FROM payments WHERE payment_id = ?', [payment_id], (err, result) => {
        if (err) {
            return res.status(500).json({ "status": 'Error', "message": err.message });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ status: 'Error', message: `Payment with ID ${payment_id} not found` });
        }
        res.json("Payment " + payment_id + " deleted successfully");
        console.log("Payment deleted");
    })
})
// UPDATE PAYMENT REQUEST
router.put('/', (req, res) => {
    var payment_id = req.query.payment_id;
    const { payment_method, status } = req.body;
        if (!payment_method || !status) {
        return res.status(400).send("All fields are required");
    }
    let sql = "UPDATE payments SET payment_method = ?, status = ? WHERE payment_id = ?";
    let values = [
        payment_method,
        status,
        payment_id
    ];
    db.query(sql, values, (err, result) => {
        if (err) {
            return res.status(500).json({ "status": 'Error', "message": err.message });
        }
        res.json("Payment updated successfully");
        console.log("Payment updated");
    });
});
// SEARCH PAYMENT REQUEST
router.get('/search', (req, res) => {
    let keyword = req.query.keyword;
    let keyvalue = req.query.keyvalue;
    let sort = req.query.sort;
    let sql = "SELECT * FROM payments where " + keyword + " LIKE ? order by payment_id " + sort;
    db.query(sql, ['%' + keyvalue + '%'], (err, result) => {
        if (err) {
            return res.json({ "status": 'Error', "message": err });
        }
        if (result.length === 0) {
            return res.status(404).send("No payments records found");
        }
        res.json(result);
        console.log(result);
    });
});
module.exports = router;