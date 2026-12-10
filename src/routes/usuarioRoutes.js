const {Router} = require("express");
const UsuarioController = require("../controllers/UsuarioController");
const { estaAutenticado } = require("../middleware/authMiddleware");

const router = Router();

router.post('/login', (req, res) => UsuarioController.login(req, res));
router.post("/", (req,res) => UsuarioController.cadastrar(req,res) );

router.get("/", estaAutenticado, (req, res) => UsuarioController.listarTodos(req, res));
router.get("/me", estaAutenticado, (req, res) => UsuarioController.me(req, res));
router.post("/logout", estaAutenticado, (req, res) => UsuarioController.logout(req, res));

router.get("/:id", estaAutenticado, (req, res) => UsuarioController.buscarPorId(req, res));
router.put("/:id", estaAutenticado, (req, res) => UsuarioController.alterar(req, res));
router.delete("/:id", estaAutenticado, (req, res) => UsuarioController.excluir(req, res));

module.exports = router;