const express = require('express');
const router = express.Router();
const db = require('../../db');
router.use(express.json());

// PARTS TABLE

//  PARTS GET REQUEST
router.get('/', (req, res) => {
    let part_id = req.query.part_id;
    if (!part_id) {
        return res.status(400).json({ status: 'Error', message: 'part_id is required' });
    }
    if (part_id == '%') {
        db.query("SELECT * FROM parts WHERE part_id LIKE ?", [part_id], (err, result) => {
            if (err) {
                return res.status(500).json({ status: 'Error', message: err.message });
            }
            res.json(result);
            console.log(result);
        })
    }
    else {
        db.query("SELECT * FROM parts WHERE part_id = ?", [part_id], (err, result) => {
            if (err) {
                return res.status(500).json({ "status": 'Error', "message": err.message });
            }
            if (result.length === 0) {
                return res.status(404).json({ status: 'Error', message: `Part with ID ${part_id} not found` });
            }
            res.json(result);
            console.log(result);
        });
    }
})
// Part POST REQUEST
router.post('/', (req, res) => {
    const { part_name, part_description, part_category, part_price, part_stock } = req.body;
    if (!part_name || !part_description || !part_category || !part_price || !part_stock) {
        return res.status(400).send("All fields are required");
    }
    let sql = "INSERT INTO parts (part_name, part_description, part_category, part_price, part_stock) VALUES (?, ?, ?, ?, ?)";
    let values = [
        part_name,
        part_description,
        part_category,
        part_price,
        part_stock
    ];
    db.query(sql, values, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).send("Error adding part: " + err.message);
        }
        console.log("Part inserted");
        res.send("Part added successfully");
    });
});
// DELETE PART REQUEST
router.delete('/', (req, res) => {
    let part_id = req.query.part_id;
    db.query('DELETE FROM parts WHERE part_id = ?', [part_id], (err, result) => {
        if (err) {
            return res.status(500).json({ "status": 'Error', "message": err.message });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ status: 'Error', message: `Part with ID ${part_id} not found` });
        }
        res.json("Part " + part_id + " deleted successfully");
        console.log("Part deleted");
    })
})
// UPDATE PART REQUEST
router.put('/', (req, res) => {
    var part_id = req.query.part_id;
    const { part_name, part_description, part_category, part_price, part_stock } = req.body;
    if (!part_name || !part_description || !part_category || !part_price || !part_stock) {
        return res.status(400).send("All fields are required");
    }
    let sql = "UPDATE parts SET part_name = ?, part_description = ?, part_category = ?, part_price = ?, part_stock = ? WHERE part_id = ?";
    let values = [
        part_name,
        part_description,
        part_category,
        part_price,
        part_stock,
        part_id
    ];
    db.query(sql, values, (err, result) => {
        if (err) {
            return res.status(500).json({ "status": 'Error', "message": err.message });
        }
        res.json("Part updated successfully");
        console.log("Part updated");
    });
});
// SEARCH PART REQUEST
router.get('/search', (req, res) => {
    let keyword = req.query.keyword;
    let keyvalue = req.query.keyvalue;
    let sort = req.query.sort;
    let sql = "SELECT * FROM parts where " + keyword + " LIKE ? order by part_id " + sort;
    db.query(sql, ['%' + keyvalue + '%'], (err, result) => {
        if (err) {
            return res.json({ "status": 'Error', "message": err });
        }
        if (result.length === 0) {
            return res.status(404).send("No parts found");
        }
        res.json(result);
        console.log(result);
    });
});
module.exports = router;