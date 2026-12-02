/**
 * Carta inicial de Osteria Fiore.
 * Se carga automáticamente si la tabla productos está vacía.
 */

const PRODUCTOS_INICIALES = [
  [1, "Bruschetta al pomodoro", "Antipasti", "Pan tostado, tomate maduro, albahaca fresca y aceite de oliva.", 280, "img/bruschetta.jpg", 0],
  [2, "Caprese di bufala", "Antipasti", "Mozzarella di bufala, tomate y reducción balsámica.", 320, "img/caprese.jpg", 0],
  [3, "Focaccia al rosmarino", "Antipasti", "Focaccia tibia con romero, sal marina y aceite virgen.", 250, "img/focaccia.jpg", 0],
  [4, "Spaghetti Carbonara", "Pasta", "Guanciale, pecorino, yema y pimienta negra.", 620, "img/carbonara.jpg", 1],
  [5, "Tagliatelle al ragù", "Pasta", "Ragù lento de res al estilo de Bolonia.", 590, "img/bolognesa.jpg", 0],
  [6, "Fettuccine Alfredo", "Pasta", "Mantequilla, parmigiano y pasta fresca al dente.", 610, "img/alfredo.jpg", 0],
  [7, "Lasagna della casa", "Pasta", "Capas de pasta, ragú, bechamel y gratinado dorado.", 680, "img/lasagna.jpg", 1],
  [8, "Pizza Margherita", "Pizza", "San Marzano, mozzarella fior di latte y albahaca.", 550, "img/margherita.jpg", 1],
  [9, "Pizza Diavola", "Pizza", "Salame picante, mozzarella y un toque de chile.", 620, "img/pepperoni.jpg", 0],
  [10, "Pizza Quattro Formaggi", "Pizza", "Mozzarella, gorgonzola, fontina y parmigiano.", 680, "img/cuatro-quesos.jpg", 0],
  [11, "Pizza Prosciutto e rucola", "Pizza", "Prosciutto crudo, rúcula y lascas de parmigiano.", 750, "img/prosciutto.jpg", 0],
  [12, "Tiramisù", "Dolci", "Mascarpone, espresso y cacao amargo.", 320, "img/tiramisu.jpg", 1],
  [13, "Panna cotta", "Dolci", "Crema sedosa con coulis de frutos rojos.", 280, "img/panna-cotta.jpg", 0],
  [14, "Cannoli siciliani", "Dolci", "Cascara crocante y ricotta dulce.", 300, "img/cannoli.jpg", 0],
  [15, "Chianti Classico", "Vinos", "Copa de tinto toscano, notas de cereza y especias.", 420, "img/vino-tinto.jpg", 0],
  [16, "Pinot Grigio", "Vinos", "Blanco fresco del norte de Italia.", 380, "img/vino-blanco.jpg", 0],
  [17, "Prosecco DOC", "Vinos", "Burbujas italianas, secas y luminosas.", 450, "img/prosecco.jpg", 0],
  [18, "Espresso", "Dolci", "Espresso intenso, servido en taza pequeña.", 140, "img/cafe.jpg", 0]
];

module.exports = { PRODUCTOS_INICIALES };
