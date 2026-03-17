var row, column, booms;
var level = new URLSearchParams(window.location.search).get("level");
var prev = new URLSearchParams(window.location.search).get("prev");
var goodBoard;
var numOfBooms;
var displayBoard;
var toPLay = true;


//the audio
const audio_right = new Audio('../../audio/right-audio.mp3');
const audio_left = new Audio('../../audio/left-audio.mp3');
const gameOverSound = new Audio('../../audio/game-over.mp3');
const winning = new Audio('../../audio/win.mp3');


//the timer
let startTime;
let timerInterval;
var timeStoped;

function createBoard() {
    //if the player wants last game and the local stogage is empty
    if ((localStorage.length === 0 || !localStorage.getItem("level")) && prev === "true") {

        document.body.innerHTML = "";

        let none = document.createElement("div");
        none.classList.add("none");

        let text = document.createElement("div");
        text.innerHTML = "No saved game";
        text.classList.add("no-game");

        let image = document.createElement("img");
        image.src = "../../images/no2.png";


        let link = document.createElement("a");
        link.href = "../html/homePage.html";
        link.innerText = "Back to home page";
        link.classList.add("toHomePage");


        none.appendChild(text);
        none.appendChild(image);
        none.appendChild(link);
        document.body.appendChild(none);
        return;
    }

    startTimer();

    if (prev == "true") {
        level = localStorage.getItem("level");
    } else {
        localStorage.setItem("level", level);
    }

    let size;
    switch (level) {
        case "hard":
            row = 16;
            column = 30;
            booms = 99;
            size = 2.6;
            break;
        case "medium":
            row = 16;
            column = 16;
            booms = 40;
            size = 2.6;
            break;
        case "easy":
            row = 9;
            column = 9;
            booms = 10;
            size = 4.2;
            document.getElementById("board").style.fontSize = "large";
            break;
    }


    //the size of the board
    document.getElementById("board").style.width = `${column * size}vw`;
    document.getElementById("board").style.height = `${row * size + 0.09}vw`;
    document.getElementById("onBoard").style.width = `${column * size}vw`;

    //create and display the board on the screen 
    numOfBooms = booms;
    for (let i = 1; i <= row; i++) {
        let line = document.createElement("div");
        line.style.height = `${size}vw`;
        for (let j = 1; j <= column; j++) {
            let sqrt = document.createElement("span");
            sqrt.id = `${i},${j}`;
            sqrt.style.height = `100%`;
            sqrt.style.width = `${size}vw`;
            sqrt.addEventListener("click", open);
            sqrt.addEventListener("contextmenu", openFlag);
            line.appendChild(sqrt);
        }
        document.getElementById("board").appendChild(line);
    }
    //if the game is new
    if (prev == "false") {
        goodBoard = Array.from({ length: row + 2 }, () => Array(column + 2).fill(0));  //new matrix 
        fillGoodBoard();   //fill the matrix 

        displayBoard = Array.from({ length: row + 2 }, () => //new matrix will contain for each cell if clicked and whats seen on that cell
            Array.from({ length: column + 2 }, () => ({
                value: "",
                clicked: "false"
            }))
        );
    }
    else {
        goodBoard = JSON.parse(localStorage.getItem("goodBoard"));
        displayBoard = JSON.parse(localStorage.getItem("displayBoard"));
        openPrevBoard();
    }

    //to show the num of mines on the screen
    document.getElementById("numOfBooms").innerHTML = numOfBooms;
}


// fill the good matrix
function fillGoodBoard() {
    randomBooms();
    for (let i = 1; i < row + 1; i++) {
        for (let j = 1; j < column + 1; j++) {
            if (goodBoard[i][j] != "b") {
                goodBoard[i][j] = sumNaighbor(i, j);
            }
        }
    }
    console.log(goodBoard);
    localStorage.setItem("goodBoard", JSON.stringify(goodBoard));
}

//fill mines
function randomBooms() {
    let r, c;
    for (let i = booms; i > 0; i--) {
        r = Math.floor(Math.random() * row) + 1;
        c = Math.floor(Math.random() * column) + 1;
        if (goodBoard[r][c] == "b") {
            i++;
        }
        else {
            goodBoard[r][c] = "b";
        }
    }
}

// colculate amount of mines
function sumNaighbor(i, j) {

    let dirI = [-1, -1, 0, 1, 1, 1, 0, -1];
    let dirJ = [0, 1, 1, 1, 0, -1, -1, -1];
    let counterBoom = 0;
    for (let k = 0; k < 8; k++) {

        if (goodBoard[i + dirI[k]][j + dirJ[k]] == "b")
            counterBoom++;
    }
    return counterBoom;
}

//if the user clicked on left buttom
function open() {
    let id = event.target.id;
    let i = parseInt(id.substring(0, id.indexOf(",")));
    let j = parseInt(id.substring(id.indexOf(",") + 1));
    let current = goodBoard[i][j];
    if (current > 0 && current < 9) {
        event.target.innerHTML = current;

        changeColor(event.target, current);
        event.target.removeEventListener("click", open);
        event.target.removeEventListener("contextmenu", openFlag);

        audio_left.play();
        checkWin();
        updateDisplayBoard(i, j);
    }
    else if (current == "b") {
        gameOver();
    }
    else {
        audio_left.play();
        openEmpties(i, j);
        updateDisplayBoard(i, j);
    }
}

function openFlag() {
    event.preventDefault();
    audio_right.play();
    if (event.target.innerHTML == "🚩") {
        event.target.innerHTML = "";
        event.target.addEventListener("click", open);
        numOfBooms++;
        document.getElementById("numOfBooms").innerHTML = numOfBooms;
    }
    else {
        event.target.innerHTML = "🚩";
        event.target.removeEventListener("click", open);
        numOfBooms--;
        document.getElementById("numOfBooms").innerHTML = numOfBooms;
        checkWin();
    }
    let id = event.target.id;
    let i = parseInt(id.substring(0, id.indexOf(",")));
    let j = parseInt(id.substring(id.indexOf(",") + 1));
    updateDisplayBoard(i, j);
}

//recursion to open empies cells
function openEmpties(i, j) {
    let id = `${i},${j}`;
    document.getElementById(id).style.backgroundColor = "rgb(174, 183, 186)";
    if (document.getElementById(id).innerHTML == "🚩") {
        document.getElementById(id).innerHTML = "";
        numOfBooms++;
        document.getElementById("numOfBooms").innerHTML = numOfBooms;
    }

    document.getElementById(id).removeEventListener("click", open);
    document.getElementById(id).removeEventListener("contextmenu", openFlag);

    let dirI = [-1, -1, 0, 1, 1, 1, 0, -1];
    let dirJ = [0, 1, 1, 1, 0, -1, -1, -1];
    for (let k = 0; k < 8; k++) {
        let currI = i + dirI[k];
        let currJ = j + dirJ[k];
        if (currI == 0 || currI == row + 1 || currJ == 0 || currJ == column + 1)
            continue;
        if (goodBoard[currI][currJ] == 0 && document.getElementById(`${currI},${currJ}`).style.backgroundColor != "rgb(174, 183, 186)") {
            openEmpties(currI, currJ);
            updateDisplayBoard(currI, currJ);
        }
        //if the cell contains a number
        else if (document.getElementById(`${currI},${currJ}`).style.backgroundColor != "rgb(174, 183, 186)") {
            document.getElementById(`${currI},${currJ}`).innerHTML = goodBoard[currI][currJ];
            document.getElementById(`${currI},${currJ}`).removeEventListener("click", open);
            document.getElementById(`${currI},${currJ}`).removeEventListener("contextmenu", openFlag);

            changeColor(document.getElementById(`${currI},${currJ}`), goodBoard[currI][currJ]);
            updateDisplayBoard(currI, currJ);
        }
    }

    checkWin();
}

function changeColor(who, current) {  //who- the cell that need change    current- the number
    switch (current) {
        case 1:
            who.style.color = "blue";
            break;
        case 2:
            who.style.color = "green";
            break;
        case 3:
            who.style.color = "red";
            break;
        case 4:
            who.style.color = "purple";
            break;
        case 5:
            who.style.color = "brown";
            break;
        case 6:
            who.style.color = "gray";
            break;
        case 7:
            who.style.color = "black";
            break;
        case 8:
            who.style.color = "cyan";
            break;
    }
}

async function checkWin() {
    for (let i = 1; i < row + 1; i++) {
        for (let j = 1; j < column + 1; j++) {
            if (goodBoard[i][j] == 0 && document.getElementById(`${i},${j}`).style.backgroundColor != "rgb(174, 183, 186)")
                return;
            else if (goodBoard[i][j] < 9 && goodBoard[i][j] > 0 && document.getElementById(`${i},${j}`).textContent == "")
                return;
        }
    }

    //if win
    winning.play();
    localStorage.clear();    //clean the local storage
    clearInterval(timerInterval);    //stop the timer
    document.getElementById("emoji").innerHTML = "😎";

    //wait 2 seconds before the message seen
    await new Promise(r => setTimeout(r, 1500));
    //clean the screen
    document.body.innerHTML = "";

    //the message on the screen
    let win = document.createElement("div");
    win.classList.add("win");

    let text = document.createElement("div");
    text.innerText = "WINNER!!😎";
    text.classList.add("winner");

    let link = document.createElement("a");
    link.href = "../html/homePage.html";
    link.innerText = "BACK TO HOME PAGE";
    link.classList.add("toHomePage");

    let newGame = document.createElement("span");
    newGame.addEventListener("click", refreshGame);
    newGame.innerText = "RESTART"
    newGame.classList.add("restart");

    win.appendChild(text);
    win.appendChild(link);
    win.appendChild(newGame)
    document.body.appendChild(win);
}


async function gameOver() {
    gameOverSound.play();
    document.getElementById("emoji").innerHTML = "😢";
    clearInterval(timerInterval);
    localStorage.clear();
    for (let i = 1; i <= row; i++) {
        for (let j = 1; j < goodBoard[i].length - 1; j++) {
            let current = `${i},${j}`;
            if (goodBoard[i][j] == 'b') {
                document.getElementById(current).innerHTML = '💥';
            }
            document.getElementById(current).removeEventListener("click", open);
            document.getElementById(current).removeEventListener("contextmenu", openFlag);
        }
    }
    await new Promise(r => setTimeout(r, 1500));
    document.body.innerHTML = "";

    //the message on the screen
    let loss = document.createElement("div");
    loss.classList.add("losser");

    let text = document.createElement("div");
    text.innerText = "GAME OVER!!😢";
    text.classList.add("gameOver");

    let link = document.createElement("a");
    link.href = "../html/homePage.html";
    link.innerText = "BACK TO HOME PAGE";
    link.classList.add("toHomePage");

    let newGame = document.createElement("span");
    newGame.addEventListener("click", refreshGame);
    newGame.innerText = "RESTART"
    newGame.classList.add("restart");

    loss.appendChild(text);
    loss.appendChild(link);
    loss.appendChild(newGame)
    document.body.appendChild(loss);
}



//for using in prevous game
function updateDisplayBoard(i, j) {
    displayBoard[i][j].value = document.getElementById(`${i},${j}`).innerHTML;
    displayBoard[i][j].clicked = "true";
    localStorage.setItem("displayBoard", JSON.stringify(displayBoard));
}

function openPrevBoard() {
    for (let i = 1; i < row + 1; i++) {
        for (let j = 1; j < column + 1; j++) {
            document.getElementById(`${i},${j}`).style.backgroundColor = "rgb(211, 215, 216)";
            if (displayBoard[i][j].clicked == "true") {

                document.getElementById(`${i},${j}`).removeEventListener("click", open);
                document.getElementById(`${i},${j}`).removeEventListener("contextmenu", openFlag);

                if (displayBoard[i][j].value == "") {
                    document.getElementById(`${i},${j}`).style.backgroundColor = "rgb(174, 183, 186)";
                }

                else {
                    document.getElementById(`${i},${j}`).innerHTML = displayBoard[i][j].value;
                    changeColor(document.getElementById(`${i},${j}`), goodBoard[i][j]);

                    if (displayBoard[i][j].value == '🚩') {
                        document.getElementById(`${i},${j}`).addEventListener("contextmenu", openFlag);
                        numOfBooms--;
                    }
                }
            }
        }
    }
}

function startTimer() {
    startTime = Date.now(); // when the game started

    if (prev == "true") {
        startTime -= localStorage.getItem("time") * 1000;
    }

    updateTimer();
    timerInterval = setInterval(updateTimer, 1000); // update the timer every second
}


function updateTimer() {
    let time = Math.floor((Date.now() - startTime) / 1000); // calculate the time that over-in seconds

    //display the time on the screen nicely
    let hour = parseInt(time / 3600);
    let minutes = parseInt(time % 3600 / 60);
    let seconds = time % 3600 % 60;
    document.getElementById("timer").innerText = `${String(hour).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    localStorage.setItem("time", time);   //store the time in the local storage
}

function stop() {
    //to stop the game
    if (toPLay) {
        //show the message "pause"
        document.getElementById("pause").style.display = "block";

        toPLay = false;
        timeStoped = Date.now();
        clearInterval(timerInterval);

        for (let i = 1; i < row + 1; i++) {
            for (let j = 1; j < column + 1; j++) {
                document.getElementById(`${i},${j}`).removeEventListener("click", open);
                document.getElementById(`${i},${j}`).removeEventListener("contextmenu", openFlag);
            }
        }
    }

    //to continue the game
    else {
        //remove the message "pause"
        document.getElementById("pause").style.display = "none";

        toPLay = true;
        startTime += Date.now() - timeStoped;
        timerInterval = setInterval(updateTimer, 1000); // replay the timer

        for (let i = 1; i < row + 1; i++) {
            for (let j = 1; j < column + 1; j++) {

                //if the cell still isnt clicked
                if (document.getElementById(`${i},${j}`).innerHTML == "" && document.getElementById(`${i},${j}`).style.backgroundColor != "rgb(174, 183, 186)") {
                    document.getElementById(`${i},${j}`).addEventListener("click", open);
                    document.getElementById(`${i},${j}`).addEventListener("contextmenu", openFlag);
                }

                else if (document.getElementById(`${i},${j}`).innerHTML == "🚩") {
                    document.getElementById(`${i},${j}`).addEventListener("contextmenu", openFlag);
                }
            }
        }
    }
}


function muteAndPlay() {
    audio_left.muted = !audio_left.muted;
    audio_right.muted = !audio_right.muted;
    gameOverSound.muted = !gameOverSound.muted;
    winning.muted = !winning.muted;
    document.getElementById("muteOrPlay").src = audio_left.muted ? "../../images/mute.png" : "../../images/play.png";
}

//start a new game with the same level
function refreshGame() {
    window.location.href = `../html/game.html?level=${level}&prev=false`;
}
















