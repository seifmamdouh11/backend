const express = require('express');
const router = express.Router();
const db = require('../../db');
router.use(express.json());

// Reviews TABLE

//  Reviews GET REQUEST
router.get('/', (req, res) => {
    let review_id= req.query.review_id;
    if (!review_id) {
        return res.status(400).json({ status: 'Error', message: 'review_id is required' });
    }
    if (review_id == '%') {
        db.query("SELECT * FROM reviews WHERE review_id LIKE ?", [review_id], (err, result) => {
            if (err) {
                return res.status(500).json({ status: 'Error', message: err.message });
            }
            res.json(result);
            console.log(result);
        })
    }
    else {
        db.query("SELECT * FROM reviews WHERE review_id = ?", [review_id], (err, result) => {
            if (err) {
                return res.status(500).json({ "status": 'Error', "message": err.message });
            }
            if (result.length === 0) {
                return res.status(404).json({ status: 'Error', message: `Review with ID ${review_id} not found` });
            }
            res.json(result);
            console.log(result);
        });
    }
})
// Review POST REQUEST
router.post('/', (req, res) => {
    const { appointment_id, user_id, rating, comment, review_date } = req.body;
    if (!rating || !comment || !user_id || !appointment_id || !review_date) {
        return res.status(400).send("All fields are required");
    }
    let sql = "INSERT INTO reviews (appointment_id, user_id, rating, comment, review_date) VALUES (?, ?, ?, ?, ?)";
    let values = [
        appointment_id,
        user_id,
        rating,
        comment,
        review_date
    ];
    db.query(sql, values, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).send("Error adding review: " + err.message);
        }
        console.log("Part inserted");
        res.send("Part added successfully");
    });
});
// DELETE REVIEW REQUEST
router.delete('/', (req, res) => {
    let review_id = req.query.review_id;
    db.query('DELETE FROM reviews WHERE review_id = ?', [review_id], (err, result) => {
        if (err) {
            return res.status(500).json({ "status": 'Error', "message": err.message });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ status: 'Error', message: `Review with ID ${review_id} not found` });
        }
        res.json("Review " + review_id + " deleted successfully");
        console.log("Review deleted");
    })
})
// UPDATE REVIEW REQUEST
router.put('/', (req, res) => {
    var review_id = req.query.review_id;
    const { appointment_id, user_id, rating, comment, review_date } = req.body;
    if (!appointment_id || !user_id || !rating || !comment || !review_date) {
        return res.status(400).send("All fields are required");
    }
    let sql = "UPDATE reviews SET appointment_id = ?, user_id = ?, rating = ?, comment = ?, review_date = ? WHERE review_id = ?";
    let values = [
        appointment_id,
        user_id,
        rating,
        comment,
        review_date,
        review_id
    ];
    db.query(sql, values, (err, result) => {
        if (err) {
            return res.status(500).json({ "status": 'Error', "message": err.message });
        }
        res.json("Review updated successfully");
        console.log("Review updated");
    });
});
// SEARCH REVIEW REQUEST
router.get('/search', (req, res) => {
    let keyword = req.query.keyword;
    let keyvalue = req.query.keyvalue;
    let sort = req.query.sort;
    let sql = "SELECT * FROM reviews where " + keyword + " LIKE ? order by review_id " + sort;
    db.query(sql, ['%' + keyvalue + '%'], (err, result) => {
        if (err) {
            return res.json({ "status": 'Error', "message": err });
        }
        if (result.length === 0) {
            return res.status(404).send("No reviews found");
        }
        res.json(result);
        console.log(result);
    });
});
module.exports = router;