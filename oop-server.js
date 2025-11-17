let express = require('express');
let app = express();
let port=8080;
const cors = require('cors');
app.use(cors());
// IMPORT ROUTES
const usersRouter = require('./api/users/users.services');
const carsRouter = require('./api/cars/cars.services');
const mechanicsRouter = require('./api/mechanics/mechanics.services');
const partsRouter = require('./api/parts/parts.services');
const reviewsRouter = require('./api/reviews/reviews.services');
const servicesRouter = require('./api/services/services.services');
const appointmentsRouter = require('./api/appointments/appointment');
const paymentsRouter = require('./api/payments/payments.services');

// MIDDLEWARE
app.use('/api/mechanics', mechanicsRouter);
app.use('/api/users', usersRouter);
app.use('/api/cars', carsRouter);
app.use('/api/parts', partsRouter);
app.use('/api/reviews', reviewsRouter);
app.use('/api/services', servicesRouter);
app.use('/api/appointments', appointmentsRouter);
app.use('/api/payments', paymentsRouter);
// TEST CONNECTION
app.get('/', (req, res) => {
    res.status(200).send('CONNECTION SUCCESSFUL');
});
// START SERVER
app.listen(port, () => {
    console.log('Server started on port ' + port);
});
