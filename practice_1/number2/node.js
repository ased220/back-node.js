const commandLineArgs = require('command-line-args');
// const md5 = require('md5');
const md5 = require('md5.js');
const fs = require('fs');
const path = require('path');
const { rejects } = require('assert');

const optionDefinitions = [
  { name: 'directory', alias: 'd', type: String }
];

const options = commandLineArgs(optionDefinitions);

if (!options.directory) {
  console.error('Необходимо указать директорию с помощью параметра --directory или -d');
  process.exit(1);
}

const directoryPath = options.directory;

function calculateMD5(filePath) {
    return new Promise ((resolve, reject) => {
        const reader = fs.createReadStream(filePath, {highWaterMark: 16* 56} );
        let hash = new md5();
        reader.on('data', function (chunk) {
          hash.update(chunk);
        });
        reader.on('end',()=>{
          hash.end();
          const md5Hash = hash.read().toString('hex'); 
          resolve(md5Hash); 
        })
        reader.on('error', (err) => {
            reject(err); 
          });
    })
}

fs.readdir(directoryPath, (err, files) => {
  if (err) {
    console.error('Ошибка при чтении директории:', err);
    return;
  }
  files.forEach(async file => {
    const filePath = path.join(directoryPath, file);
    const stat = fs.statSync(filePath);
    if (stat.isFile()) {
        try {
          const hash = await calculateMD5(filePath); 
          console.log(`${file} ${hash}`);
        } catch (error) {
          console.error(`Ошибка при вычислении хеша для файла ${file}:`, error);
        }
    }
  });
});