const http = require('http');
const fs = require('fs').promises;
const { createReadStream } = require('fs');
const path = require('path');
const url = require('url');
const PORT = 3000;

const estensioni = {
    ".html": [{ "Content-Type": "text/html" }, "./html/"],
    ".css": [{ "Content-Type": "text/css" }, "./css/"],
    ".js": [{ "Content-Type": "text/javascript" }, "./js/"],
    ".jpg": [{ "Content-Type": "image/jpeg" }, "./img/"],
    ".png": [{ "Content-Type": "image/png" }, "./img/"],
    ".jpeg": [{ "Content-Type": "image/jpeg" }, "./img/"],
};
const discardedExtensions = {
    ".ico": true, 
    ".json": true
};

const regex = {
    "nome" : /^[a-zA-Z]+$/,
    "cognome" : /^[a-zA-Z]+$/,
    "email" : /^[a-zA-Z.]+@[a-zA-Z]+(\.[a-zA-Z]{1,}){1,}$/,
    "data": /^\d{4}-\d{2}-\d{2}$/,
    "genere": /^(maschile)|(femminile)|(altro)$/,
    "password": /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]{8,}$/,
    "patenti": /(macchina)|(moto)|(barca)/,
    "scuola": /^(liceo)|(istituto_tecnico)|(istituto_professionale)|(altro)$/,
    "commenti": /^.*$/,
    "immagine" : /^.+\.((png)|(jpg)|(jpeg))$/
};



function requestHandler(request, response){
    let request_url = path.basename(request.url);
    console.log("Richiesta per: " + request_url)
    if(request_url.includes("?")){
        //Incontrato un form
        form(request_url, response)
    } else {
        carica(request_url, response)
    }

    

    
}

async function carica(request_url, response) {
    if(request_url == "")
        request_url = "index.html"

    estensione = path.extname(request_url)
    info = estensioni[estensione]

    if (info){
        //Estensione supportata
        const filePath = path.join(__dirname, info[1], request_url);
        try {
            data = await fs.readFile(filePath)
            response.writeHead(200, info[0])
            response.end(data)
        } catch (error) {
            console.error("Errore nella lettura dal server di: " + request_url)
            response.writeHead(500, {"Content-Type": "text/plain"})
            response.end("Errore interno del server")
        }

    } else if (discardedExtensions[estensione]) {
        console.log("Richiesta scartata per url: " + request_url);
        response.writeHead(204);
        response.end();
    } else {
        
        console.log("Errore 415, estensione non supportata: " + request_url);
        response.writeHead(415);
        response.end();
    }
}

async function form(request_url, response) {

    
    const parsed = url.parse(request_url,  true)
    let nome = parsed.query.cognome
    let cognome = parsed.query.cognome
    let email = parsed.query.email
    let data = parsed.query.data
    let genere = parsed.query.genere
    let password = parsed.query.password
    let patenti = parsed.query.patenti
    let scuola = parsed.query.scuola
    let commenti = parsed.query.commenti
    let immagine = parsed.query.immagine

    let string_errore = ""
    if (regex["nome"].test(nome)) {
        console.log(nome + " Ok")
    } else {
        string_errore += "Errore campo nome\n"
        console.log(nome + " ERR")
    }
    if (regex["cognome"].test(cognome)) {
        console.log(cognome + " Ok")
    } else {
        string_errore += "Errore campo cognome\n"
        console.log(cognome + " ERR")
    }

    if (regex["email"].test(email)) {
        console.log(email + " Ok")
    } else {
        string_errore += "Errore campo email\n"
        console.log(email + " ERR")
    }
    if (regex["data"].test(data)) {
        console.log(data + " Ok")
    } else {
        string_errore += "Errore campo data\n"
        console.log(data + " ERR")
    }
    if (regex["genere"].test(genere)) {
        console.log(genere + " Ok")
    } else {
        string_errore += "Errore campo genere\n"
        console.log(genere + " ERR")
    }
    if (regex["password"].test(password)) {
        console.log(password + " Ok")
    } else {
        string_errore += "Errore campo password\n"
        console.log(password + " ERR")
    }
    if (regex["patenti"].test(patenti)) {
        console.log(patenti + " Ok")
    } else {
        string_errore += "Errore campo patenti\n"
        console.log(patenti + " ERR")
    }
    if (regex["scuola"].test(scuola)) {
        console.log(scuola + " Ok")
    } else {
        string_errore += "Errore campo scuola\n"
        console.log(scuola + " ERR")
    }
    if (regex["commenti"].test(commenti)) {
        console.log(commenti + " Ok")
    } else {
        string_errore += "Errore campo commenti\n"
        console.log(commenti + " ERR")
    }
    if (regex["immagine"].test(immagine)) {
        console.log(immagine + " Ok")
    } else {
        string_errore += "Errore campo immagine\n"
        console.log(immagine + " ERR")
    }

    if (string_errore == ""){
        response.writeHead(202, {"Content-Type": "text/plain"})
        response.end("Form inviato con successo")
    } else {
        response.writeHead(400, {"Content-Type": "text/plain"})
        response.end(string_errore)
    }

    console.log(parsed);
}

async function pagina404(response) {
    file = "./404.html"
    data = fs.readFile(file)
    response.writeHead(404, {"Content-Type": "text/html"})
    response.end(data)
}





const server = http.createServer(requestHandler);

server.listen(PORT, () => {
    console.log("Server in ascolto sulla porta " +  PORT);
});