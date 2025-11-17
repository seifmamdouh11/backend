const express = require('express');
const router = express.Router();
const db = require('../../db');
router.use(express.json());

// Services TABLE

//  Services GET REQUEST
router.get('/', (req, res) => {
    let service_id= req.query.service_id;
    if (!service_id) {
        return res.status(400).json({ status: 'Error', message: 'service_id is required' });
    }
    if (service_id == '%') {
        db.query("SELECT * FROM services WHERE service_id LIKE ?", [service_id], (err, result) => {
            if (err) {
                return res.status(500).json({ status: 'Error', message: err.message });
            }
            res.json(result);
            console.log(result);
        })
    }
    else {
        db.query("SELECT * FROM services WHERE service_id = ?", [service_id], (err, result) => {
            if (err) {
                return res.status(500).json({ "status": 'Error', "message": err.message });
            }
            if (result.length === 0) {
                return res.status(404).json({ status: 'Error', message: `Service with ID ${service_id} not found` });
            }
            res.json(result);
            console.log(result);
        });
    }
})
// Service POST REQUEST
router.post('/', (req, res) => {
    const { service_name, service_description, service_price } = req.body;
    if (!service_name || !service_description || !service_price) {
        return res.status(400).send("All fields are required");
    }
    let sql = "INSERT INTO services (service_name, service_description, service_price) VALUES (?, ?, ?)";
    let values = [
        service_name,
        service_description,
        service_price
    ];
    db.query(sql, values, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).send("Error adding service: " + err.message);
        }
        console.log("Service inserted");
        res.send("Service added successfully");
    });
});
// DELETE SERVICE REQUEST
router.delete('/', (req, res) => {
    let service_id = req.query.service_id;
    db.query('DELETE FROM services WHERE service_id = ?', [service_id], (err, result) => {
        if (err) {
            return res.status(500).json({ "status": 'Error', "message": err.message });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ status: 'Error', message: `Service with ID ${service_id} not found` });
        }
        res.json("Service " + service_id + " deleted successfully");
        console.log("Service deleted");
    })
})
// UPDATE SERVICE REQUEST
router.put('/', (req, res) => {
    var service_id = req.query.service_id;
    const { service_name, service_description, service_price } = req.body;
    if (!service_name || !service_description || !service_price) {
        return res.status(400).send("All fields are required");
    }
    let sql = "UPDATE services SET service_name = ?, service_description = ?, service_price = ? WHERE service_id = ?";
    let values = [
        service_name,
        service_description,
        service_price,
        service_id
    ];
    db.query(sql, values, (err, result) => {
        if (err) {
            return res.status(500).json({ "status": 'Error', "message": err.message });
        }
        res.json("Service updated successfully");
        console.log("Service updated");
    });
});
// SEARCH SERVICE REQUEST
router.get('/search', (req, res) => {
    let keyword = req.query.keyword;
    let keyvalue = req.query.keyvalue;
    let sort = req.query.sort;
    let sql = "SELECT * FROM services where " + keyword + " LIKE ? order by service_id " + sort;
    db.query(sql, ['%' + keyvalue + '%'], (err, result) => {
        if (err) {
            return res.json({ "status": 'Error', "message": err });
        }
        if (result.length === 0) {
            return res.status(404).send("No services found");
        }
        res.json(result);
        console.log(result);
    });
});
module.exports = router;