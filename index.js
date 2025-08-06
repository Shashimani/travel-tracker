import express from "express";
import bodyParser from "body-parser";
import pg from "pg";

const db = new pg.Client({
  user:"postgres",
  password: "Mani@2002",
  database: "world",
  host: "localhost",
  port: 5432

});

db.connect();

async function checkVisited() {
  const result = await db.query("SELECT country_code FROM visited_countries");

  let countries = [];

  result.rows.forEach(country=>{
    countries.push(country.country_code);
  })

  return countries;
}

const app = express();
const port = 3000;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

app.get("/", async (req, res) => {
  //Write your code here.
  const result = await db.query("SELECT * FROM visited_countries");
  console.log(result.rows);

  let countries = [];

  result.rows.forEach(country =>{
    countries.push(country.country_code);
  });

  console.log(countries);

  res.render("index.ejs", {
    countries : countries,
    total : countries.length
  })

});

app.post("/add", async(req, res)=>{
    const input = req.body.country;
    console.log(input);

    try{
      const result = await db.query("SELECT country_code FROM countries WHERE LOWER(country_name) LIKE '%' || $1 || '%';", [input.toLowerCase()]);
    //console.log(result.rows);

    const data = result.rows[0];
    const country_code = data.country_code;
    //console.log(country_code);
    try{
      await db.query("INSERT INTO visited_countries (country_code) VALUES (($1))",[country_code]);
      res.redirect("/");
    }catch(err){
      console.log(err);
      const countries = await checkVisited();
      
      res.render("index.ejs", {
        countries : countries,
        total : countries.length,
        error : "Country already visited, try again with different country name!"
      });
    }

    }catch(err){
      console.log(err);
      const countries = await checkVisited();

      res.render("index.ejs", {
        countries : countries,
        total : countries.length,
        error : "Country name not found, try again with different name!"
      })
    }


});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
