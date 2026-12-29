const express = require('express');
const app = express();
const router = require('./routers/basicRouter');

app.use(express.json());
app.use('/api', router);

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});