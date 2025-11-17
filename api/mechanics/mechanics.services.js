const express = require('express');
const router = express.Router();
const db = require('../../db');
router.use(express.json());

// MECHANIC TABLE
//  MECHANIC GET REQUEST
router.get('/', (req, res) => {
    let mechanic_id = req.query.mechanic_id;
    if (mechanic_id == '%') {
        db.query("SELECT * FROM mechanics", (err, result) => {
            if (err) {
               return res.json({ "status": 'Error', "message": err });
            }
            res.json(result);
        });
    }
    else {
        db.query("SELECT * FROM mechanics WHERE mechanic_id = ?", [mechanic_id], (err, result) => {
            if (err) {
                res.json({ "status": 'Error', "message": err });
            }
            if (result.length === 0) {
                return res.status(404).send("Mechanic not found");
            }
            res.json(result);
            console.log(result);
        });
    }
})
// MECHANIC POST REQUEST
router.post('/', (req, res) => {
    const { mechanic_name, mechanic_phone, mechanic_specialization, mechanic_years_of_experience, mechanic_salary, mechanic_availability } = req.body;
    if (!mechanic_name || !mechanic_phone || !mechanic_specialization || !mechanic_years_of_experience || !mechanic_salary || !mechanic_availability) {
        return res.status(400).send("All fields are required");
    }
    let sql = "INSERT INTO mechanics (mechanic_name, mechanic_phone, mechanic_specialization, mechanic_years_of_experience, mechanic_salary, mechanic_availability) VALUES (?, ?, ?, ?, ?, ?)";
    let values = [
        mechanic_name,
        mechanic_phone,
        mechanic_specialization,
        mechanic_years_of_experience,
        mechanic_salary,
        mechanic_availability
    ];
    db.query(sql, values, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).send("Error adding mechanic: " + err.message);
        }
        console.log("record inserted");
        res.send("Mechanic added successfully");
    });
});
// DELETE MECHANIC REQUEST
router.delete('/', (req, res) => {
    let mechanic_id = req.query.mechanic_id;
    db.query('DELETE FROM mechanics WHERE mechanic_id = ?', [mechanic_id], (err, result) => {
        if (err) {
            throw err;
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ status: 'Error', message: `Mechanic with ID ${mechanic_id} not found` });
        }
        res.json(" Mechanic With ID " + mechanic_id + " deleted successfully");
        console.log("Mechanic deleted");
    })
})
// UPDATE MECHANIC REQUEST
router.put('/', (req, res) => {
    var mechanic_id = req.query.mechanic_id;
    const { mechanic_name, mechanic_phone, mechanic_specialization, mechanic_years_of_experience, mechanic_salary, mechanic_availability } = req.body;
        if (!mechanic_name || !mechanic_phone || !mechanic_specialization || !mechanic_years_of_experience || !mechanic_salary || !mechanic_availability) {
        return res.status(400).send("All fields are required");
    }
    let sql = "UPDATE mechanics SET mechanic_name = ?, mechanic_phone = ?, mechanic_specialization = ?, mechanic_years_of_experience = ?, mechanic_salary = ?, mechanic_availability = ? WHERE mechanic_id = ?";
    let values = [
        mechanic_name,
        mechanic_phone,
        mechanic_specialization,
        mechanic_years_of_experience,
        mechanic_salary,
        mechanic_availability,
        mechanic_id
    ];
    db.query(sql, values, (err, result) => {
        if (err) {
            res.json({ "status": 'Error', "message": err });
        }
        res.json("Mechanic updated successfully");
        console.log("Mechanic updated");
    });
});
// SEARCH MECHANIC REQUEST
router.get('/search', (req, res) => {
    let keyword = req.query.keyword;
    let keyvalue = req.query.keyvalue;
    let sort = req.query.sort;
    let sql = "SELECT * FROM mechanics where "+keyword+" LIKE ? order by mechanic_id " + sort;
    db.query(sql, ['%'+keyvalue+'%'], (err, result) => {
        if (err) {
           return  res.json({ "status": 'Error', "message": err });
        }
        if (result.length === 0) {
            return res.status(404).send("No mechanics found");
        }
        res.json(result);
        console.log(result);
    });
});
module.exports = router;