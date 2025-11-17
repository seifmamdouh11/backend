const express = require('express');
const router = express.Router();
const db = require('../../db');
router.use(express.json());

// USER TABLE

//  USER GET REQUEST
router.get('/', (req, res) => {
    let car_id = req.query.car_id;
    if (!car_id) {
        return res.status(400).json({ status: 'Error', message: 'car_id is required' });
    }
    if (car_id == '%') {
        db.query("SELECT * FROM cars WHERE car_id LIKE ?", [car_id], (err, result) => {
            if (err) {
                return res.status(500).json({ status: 'Error', message: err.message });
            }
            res.json(result);
            console.log(result);
        })
    }
    else {
        db.query("SELECT * FROM cars WHERE car_id = ?", [car_id], (err, result) => {
            if (err) {
                return res.status(500).json({ "status": 'Error', "message": err.message });
            }
            if (result.length === 0) {
                return res.status(404).json({ status: 'Error', message: `Car with ID ${car_id} not found` });
            }
            res.json(result);
            console.log(result);
        });
    }
})
// USER POST REQUEST
router.post('/', (req, res) => {
    const { user_id, car_brand, car_model, car_year, car_license } = req.body;
    if (!user_id ||!car_brand || !car_model || !car_year || !car_license) {
        return res.status(400).send("All fields are required");
    }
    let sql = "INSERT INTO cars (user_id, car_brand, car_model, car_year, car_license) VALUES (?, ?, ?, ?, ?)";
    let values = [
        user_id,
        car_brand,
        car_model,
        car_year,
        car_license
    ];
    db.query(sql, values, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).send("Error adding car: " + err.message);
        }
        console.log("car inserted");
        res.send("Car added successfully");
    });
});
// DELETE USER REQUEST
router.delete('/', (req, res) => {
    let car_id = req.query.car_id;
    db.query('DELETE FROM cars WHERE car_id = ?', [car_id], (err, result) => {
        if (err) {
            return res.status(500).json({ "status": 'Error', "message": err.message });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ status: 'Error', message: `Car with ID ${car_id} not found` });
        }
        res.json("Car " + car_id + " deleted successfully");
        console.log("Car deleted");
    })
})
// UPDATE USER REQUEST
router.put('/', (req, res) => {
    var car_id = req.query.car_id;
    const {  car_brand, car_model, car_year, car_license } = req.body;
    let sql = "UPDATE cars SET car_brand = ?, car_model = ?, car_year = ?, car_license = ? WHERE car_id = ?";
    let values = [
        car_brand,
        car_model,
        car_year,
        car_license,
        car_id
    ];
    db.query(sql, values, (err, result) => {
        if (err) {
            return res.status(500).json({ "status": 'Error', "message": err.message });
        }
        res.json("Car updated successfully");
        console.log("Car updated");
    });
});
// SEARCH USER REQUEST
router.get('/search', (req, res) => {
    let keyword = req.query.keyword;
    let keyvalue = req.query.keyvalue;
    let sort = req.query.sort;
    let sql = "SELECT * FROM cars where " + keyword + " LIKE ? order by car_id " + sort;
    db.query(sql, ['%' + keyvalue + '%'], (err, result) => {
        if (err) {
            return res.json({ "status": 'Error', "message": err });
        }
        if (result.length === 0) {
            return res.status(404).send("No cars found");
        }
        res.json(result);
        console.log(result);
    });
});
module.exports = router;