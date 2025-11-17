const express = require('express');
const router = express.Router();
const db = require('../../db');
router.use(express.json());

// APPOINTMENT TABLE
//  APPOINTMENT GET REQUEST
router.get('/', (req, res) => {
    let appointment_id = req.query.appointment_id;
    if (appointment_id == '%') {
        db.query("SELECT * FROM appointments", (err, result) => {
            if (err) {
                return res.json({ "status": 'Error', "message": err });
            }
            res.json(result);
        });
    }
    else {
        db.query("SELECT * FROM appointments WHERE appointment_id = ?", [appointment_id], (err, result) => {
            if (err) {
                res.json({ "status": 'Error', "message": err });
            }
            res.json(result);
            console.log(result);
        });
    }
})
// APPOINTMENT POST REQUEST
router.post('/', (req, res) => {
    const { user_id, car_id, mechanic_id, service_id, scheduled_datetime, status } = req.body;
    if (!user_id || !car_id || !mechanic_id || !service_id || !scheduled_datetime || !status) {
        return res.status(400).send("All fields are required");
    }
    let sql = "INSERT INTO appointments (user_id, car_id, mechanic_id, service_id, scheduled_datetime, status) VALUES (?, ?, ?, ?, ?, ?)";
    let values = [
        user_id,
        car_id,
        mechanic_id,
        service_id,
        scheduled_datetime,
        status
    ];
    db.query(sql, values, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).send("Error adding appointment: " + err.message);
        }
        console.log("record inserted");
        res.send("Appointment added successfully");
    });
});
// DELETE APPOINTMENT REQUEST
router.delete('/', (req, res) => {
    let appointment_id = req.query.appointment_id;
    db.query('DELETE FROM appointments WHERE appointment_id = ?', [appointment_id], (err, result) => {
        if (err) {
            throw err;
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ status: 'Error', message: `Appointment with ID ${appointment_id} not found` });
        }
        res.json(" Appointment With ID " + appointment_id + " deleted successfully");
        console.log("Appointment deleted");
    })
})
// UPDATE APPOINTMENT REQUEST
router.put('/', (req, res) => {
    var appointment_id = req.query.appointment_id;
    const { user_id, car_id, mechanic_id, service_id, scheduled_datetime, status } = req.body;
    if (!user_id || !car_id || !mechanic_id || !service_id || !scheduled_datetime || !status) {
        return res.status(400).send("All fields are required");
    }
    let sql = "UPDATE appointments SET user_id = ?, car_id = ?, mechanic_id = ?, service_id = ?, scheduled_datetime = ?, status = ? WHERE appointment_id = ?";
    let values = [
        user_id,
        car_id,
        mechanic_id,
        service_id,
        scheduled_datetime,
        status,
        appointment_id
    ];
    db.query(sql, values, (err, result) => {
        if (err) {
            throw err;
        }
        res.json("Appointment updated successfully");
        console.log("Appointment updated");
    });
});
// SEARCH APPOINTMENT REQUEST
router.get('/search', (req, res) => {
    let keyword = req.query.keyword;
    let keyvalue = req.query.keyvalue;
    let sort = req.query.sort;
    let sql = "SELECT * FROM appointments where " + keyword + " LIKE ? order by appointment_id " + sort;
    db.query(sql, ['%' + keyvalue + '%'], (err, result) => {
        if (err) {
            return res.json({ "status": 'Error', "message": err });
        }
        res.json(result);
        console.log(result);
    });
});
module.exports = router;