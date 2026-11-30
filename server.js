
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');

const connection = require('./config/db');
const product = require('./models/productmodel');
const limiter = require('./middlewares/ratelimit');

const app = express();
const port = 3000;

// Middleware
app.use(express.json());
app.use(morgan('combined'));
app.use(cors());
app.use(limiter);

// Health Check
app.get('/health', (req, res) => {
    res.json({ msg: "server is active 🟢" });
});

// Add Single Product
app.post('/products', async (req, res) => {
    try {
        await product.create(req.body);

        res.status(201).json({ msg: "product saved" });

    } catch (error) {
        res.status(500).json({ msg: error.message });
    }
});

// Add Multiple Products
app.post('/bulkproducts', async (req, res) => {
    try {
        await product.insertMany(req.body);

        res.status(201).json({ msg: "products saved" });

    } catch (error) {
        res.status(500).json({ msg: error.message });
    }
});

// Get All Products with Limit
app.get('/products', async (req, res) => {
    try {
        let productslimit = Number(req.query.maxlimit) || 10;

        let fetchedproducts = await product.find().limit(productslimit);

        res.status(200).json(fetchedproducts);

    } catch (error) {
        res.status(500).json({ msg: error.message });
    }
});

// Get Single Product using Query Parameter
app.get('/product', async (req, res) => {
    try {
        let productid = req.query.pid;

        let fetchedproduct = await product.findOne({ id: productid });

        if (!fetchedproduct) {
            return res.status(404).json({
                msg: "product not found"
            });
        }

        res.status(200).json(fetchedproduct);

    } catch (error) {
        res.status(500).json({ msg: error.message });
    }
});

// Delete Product using Route Parameter
app.delete('/product/:id', async (req, res) => {
    try {
        let proid = req.params.id;

        let deletedproduct = await product.findByIdAndDelete(proid);

        if (!deletedproduct) {
            return res.status(404).json({
                msg: "product not found"
            });
        }

        res.status(200).json({
            msg: "product deleted successfully"
        });

    } catch (error) {
        res.status(500).json({ msg: error.message });
    }
});

// Update Product using PATCH
app.patch('/product/:id', async (req, res) => {
    try {
        let prodid = req.params.id;

        let updatedproduct = await product.findByIdAndUpdate(
            prodid,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedproduct) {
            return res.status(404).json({
                msg: "product not found"
            });
        }

        res.status(200).json({
            msg: "product updated successfully",
            data: updatedproduct
        });

    } catch (error) {
        res.status(500).json({ msg: error.message });
    }
});

// Start Server after Database Connection
const startServer = async () => {
    try {
        await connection();

        app.listen(port, () => {
            console.log(`server is running on ${port}`);
        });

    } catch (error) {
        console.log("Database connection failed:", error.message);
    }
};

startServer();
