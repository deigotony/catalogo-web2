require('dotenv').config();
const express=require("express");
const path = require("path")
const itemRoutes=require("./routes/itemRoutes");
const usuarioRoutes=require("./routes/usuarioRoutes");
const categoriaRoutes=require("./routes/categoriaRoutes");

const app=express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, "../public")));


app.use("/usuarios", usuarioRoutes);
app.use("/itens", itemRoutes);
app.use("/categorias", categoriaRoutes);

app.use((req, res) => {
    return res.status(404).json({
        erro: "Rota não encontrada"
    });
});

module.exports=app;