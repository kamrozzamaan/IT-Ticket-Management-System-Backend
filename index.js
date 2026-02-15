const app = require('./ticket/app')
const config = require('config');

const PORT = config.get("PORT");

app.listen(PORT, () => {
  console.log(`Server is running at ${PORT}`);
});