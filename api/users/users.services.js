const express = require('express');
const router = express.Router();
const db = require('../../db');
router.use(express.json());

// USER TABLE
//  USER GET REQUEST
router.get('/', (req, res) => {
    let user_id = req.query.user_id;
    if (user_id == '%') {
        db.query("SELECT * FROM users", (err, result) => {
            if (err) {
                return res.json({ "status": 'Error', "message": err });
            }
            res.json(result);
        });
    }
    else if (isNaN(user_id)) {
        return res.json({ "status": 'Error', "message": 'user_id must be a number' });
    }
    else {
        db.query("SELECT * FROM users WHERE user_id = ?", [user_id], (err, result) => {
            if (err) {
                res.json({ "status": 'Error', "message": err });
            }
            res.json(result);
            console.log(result);
        });
    }
})
// USER POST REQUEST
router.post('/', (req, res) => {
    const { user_first_name, user_last_name, user_email, user_password, user_phone, user_address } = req.body;
    if (!user_first_name || !user_last_name || !user_email || !user_password || !user_phone || !user_address) {
        return res.status(400).send("All fields are required");
    }
    let sql = "INSERT INTO users (user_first_name, user_last_name, user_email, user_password, user_phone, user_address) VALUES (?, ?, ?, ?, ?, ?)";
    let values = [
        user_first_name,
        user_last_name,
        user_email,
        user_password,
        user_phone,
        user_address
    ];
    db.query(sql, values, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).send("Error adding user: " + err.message);
        }
        console.log("record inserted");
        res.send("User added successfully");
    });
});
// DELETE USER REQUEST
router.delete('/', (req, res) => {
    let user_id = req.query.user_id;
    db.query('DELETE FROM users WHERE user_id = ?', [user_id], (err, result) => {
        if (err) {
            throw err;
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ status: 'Error', message: `User with ID ${user_id} not found` });
        }
        res.json(" User With ID " + user_id + " deleted successfully");
        console.log("User deleted");
    })
})
// UPDATE USER REQUEST
router.put('/', (req, res) => {
    var user_id = req.query.user_id;
    const { user_first_name, user_last_name, user_email, user_password, user_phone, user_address } = req.body;
     if (!user_first_name || !user_last_name || !user_email || !user_password || !user_phone || !user_address) {
        return res.status(400).send("All fields are required");
    }
    let sql = "UPDATE users SET user_first_name = ?, user_last_name = ?, user_email = ?, user_password = ?, user_phone = ?, user_address = ? WHERE user_id = ?";
    let values = [
        user_first_name,
        user_last_name,
        user_email,
        user_password,
        user_phone,
        user_address,
        user_id
    ];
    db.query(sql, values, (err, result) => {
        if (err) {
            throw err;
        }
        res.json("User updated successfully");
        console.log("User updated");
    });
});
// SEARCH USER REQUEST
router.get('/search', (req, res) => {
    let keyword = req.query.keyword;
    let keyvalue = req.query.keyvalue;
    let sort = req.query.sort;
    let sql = "SELECT * FROM users where " + keyword + " LIKE ? order by user_id " + sort;
    db.query(sql, ['%' + keyvalue + '%'], (err, result) => {
        if (err) {
            return res.json({ "status": 'Error', "message": err });
        }
        res.json(result);
        console.log(result);
    });
});
// Login USER REQUEST
let loginCounter = 0;
let failedLoginCounter = 0;
router.get('/login', (req, res) => {
    const { user_email, user_password } = req.query;
    if (!user_email || !user_password) {
        return res.json({ status: 'Error', message: 'Email and password are required' });
    }
    let values = [user_email, user_password];
    let sql = "SELECT * FROM users WHERE user_email = ? AND user_password = ?";
    db.query(sql, values, (err, result) => {
        if (err) {
            return res.json({ "status": 'Error', "message": err });
        }
        else {
            if (result.length === 0) {
                failedLoginCounter++;
                console.log("Failed Login Attempt Count: " + failedLoginCounter);
                return res.status(404).send("Invalid email or password");
            }
            else {
                res.json({ "status": 'Success', "message": 'Login successful' });
                loginCounter++;
                console.log(result);
                console.log("Login Success Count: " + loginCounter);
            }
        }
    })
});
router.get('/addrole',(req,res)=>{
    let sql="ALTER TABLE users ADD COLUMN role VARCHAR(200) DEFAULT 'USER'"
    db.query(sql,(err,result)=>{
        if(err){
            return res.json({"status":'Error',"message":err});
        }
        res.json({"status":'Success',"message":'Role column added successfully'});
    })
});
module.exports = router;