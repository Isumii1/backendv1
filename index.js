const http = require('http');
const fs = require('fs');
const { json } = require('stream/consumers');


const host = '127.0.0.1';
const port = 7000;

const server = http.createServer((req, res)=>{
    switch(true){
        //alap endpoint
        case req.url === '/' && req.method === 'GET':
            res.setHeader('content-type','application/json; charset:utf-8');
            res.writeHead(200);
            res.end(JSON.stringify({message: 'Hello'}));
            break;
            //osszzes szinesz lekerdezese endpoint
            case req.url === '/actors' && req.method === 'GET':
                fs.readFile('./actors.json',(err, file)=>{
                    if(err){
                        res.setHeader('content-type','application/json; charset:utf-8');
                        res.end(JSON.stringify({error: 'Szerver hiba a fájl olvasásakor!'}));
                        return;
                    }
                    res.setHeader('content-type','application/json; charset:utf-8');
                    res.writeHead(200);
                    res.end(file);
                });
                break;
            
            // uj szinesz felvetele a fajlba
            case req.url === '/actors' && req.method === 'POST':
                let body = '';
                req.on('data', (chunk)=>{
                    body += chunk.toString();
                });
                req.on('end',()=>{
                    newActor = JSON.parse(body);

                    fs.readFile('./actors.json',(err,file)=>{
                        if(err){
                            res.setHeader('content-type','application/json; charset:utf-8');
                            res.statusCode = 500;
                            res.end(JSON.stringify({ error: 'Szerver hiba fájl olvasásakor!'}));
                            return;
                        }
                        const actors = JSON.parse(file);
                        //keressuk meg a legnagyobb id-u elemet
                        let maxID = 0;
                        for (const actor of actors) {
                            if(actor.id  > maxID){
                                maxID=actor.id;
                            }
                        }
                        newActor.id = maxID + 1;
                        actors.push(newActor);
                        fs.writeFile('./actors.json', JSON.stringify(actors,null,2), ()=>{
                            res.setHeader('content-type','application/json; charset:utf-8');
                            res.statusCode = 201
                            res.end(JSON.stringify(newActor));
                        });
                    });
                });
                break;
            //ha nincs ilyen endpoint amit keresunk
            default:
                res.setHeader('content-type','application/json; charset:utf-8');
                res.statusCode(404);
                res.end(JSON.stringify({error: '404 - Nem található'}))
    }
});

server.listen(port,host, ()=>{
    console.log(`A szerver itt fut: http://${host}:${port}`);
})