const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin
})

rl.question("Enter the text",(answer) =>{

    answer = reload(answer, '-');
    answer = reload(answer, '_');
    console.log(answer);

    rl.close();
});

function reload(elements, remove){
    const arr = elements.split(remove);
    for (let i=1; i <arr.length; i++){
        arr[i] = arr[i][0].toUpperCase() + arr[i].slice(1);
    }
     return arr.join('');
}