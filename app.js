
const express = require('express');
const product = require('./product');
//connect db with backend server step-1
const mongoose=require('mongoose')
const cors = require('cors');

const app = express();
const port = 3000;

// Logger middleware
let logger = (req, res, next) => {
    console.log(req.method, Date.now(), "Middleware passed");
    next();
};

// Middleware
app.use(logger);
app.use(express.json());

app.use(cors({
    origin: 'http://localhost:5173'
}));
//step2(establish connection)
async function connection(){
await mongoose.connect('mongodb://localhost:27017/SECEDB')
}

//step3 create a schema
let productschema=new mongoose.Schema({
    title:{type:String,required:true},
    price:{type:Number,required:true},
    image:{type:String,required:true},
})

//step4-create a model
let productmodel=mongoose.model('products',productschema)


// Welcome route
app.get('/', (req, res) => {
    res.send("Welcome");
});

// Get all products
app.get('/products', (req, res) => {
    res.json(product);
});

// Add new product
app.post('/product', (req, res) => {
    const { id, title, price, image } = req.body;

    if (!id || !title || price == null || !image) {
        return res.status(400).json({
            msg: "Please provide all product details"
        });
    }

    const newproducts = {
        id,
        title,
        price,
        image
    };

    product.push(newproducts);

    res.json({
        msg: "Product saved successfully",
        product: newproducts
    });
});

// Get product by ID
app.get('/product/:productid', (req, res) => {
    const id = Number(req.params.productid);

    const selectedProduct = product.find(p => p.id === id);

    if (!selectedProduct) {
        return res.status(404).json({
            msg: "Product not found"
        });
    }

    res.json(selectedProduct);
});

// Start server
app.listen(port, async() => {
    console.log(`Server is running on ${port}`);
  
    
   connection();
    console.log("db is connected")

    //we will get an object insead of array if we use findOne method. If we use find then array la output varum terminal la
  // let p=await productmodel.findOne({title:"iphone 16"})
    //  console.log(p)

      let p=await productmodel.findById('6b0d0142f25ff24e4fe0f1c6')
      console.log(p)
    
    
});

