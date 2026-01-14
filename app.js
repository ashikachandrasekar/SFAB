var http = require('http');
var fs = require('fs');
var index = fs.readFileSync( 'index.html');

var SerialPort = require('serialport');
const parsers = SerialPort.parsers;

const parser = new parsers.Readline({
    delimiter: '\r\n'
});

var port = new SerialPort('COM5',{ 
    baudRate: 9600,
    dataBits: 8,
    parity: 'none',
    stopBits: 1,
    flowControl: false
});

port.pipe(parser);

var app = http.createServer(function(req, res) {
    res.writeHead(200, {'Content-Type': 'text/html'});
    res.end(index);
});

var io = require('socket.io').listen(app);

io.on('connection', function(socket) {
    
    console.log('Node is listening to port');
    
});

parser.on('data', function(data) {
    
    console.log('Received data from port: ' + data);
    
    io.emit('data', data);
    
});

app.listen(3000);

const twilio = require('twilio');
const accountSid = ''; // Replace with your accountid from twilio
const authToken = ''; // Replace with your auth token
const client = twilio(accountSid, authToken);

function sendSMS(message) {
  client.messages.create({
     body: message,
     from: '', // Replace with your twilio phone number
     to: '' // Replace with phone number which will get the alerts
  })
  .then(message => console.log("SMS sent:", message.sid))
  .catch(error => console.error("Error sending SMS:", error));
}

// Call sendSMS function based on the bridge status
let previousState = null;  // Variable to track the previous state

parser.on('data', function(data) {
  console.log('Received data from port:', data);
  io.emit('data', data);

  // Only send SMS if the state changes (from 1 to 0 or 0 to 1)
  if (previousState !== null && previousState !== data) {
    const message = data === "0.00" ? "Water level detected, bridge height changing." : "No water detected, bridge stable.";
    sendSMS(message);
  }

  // Update the previous state for the next comparison
  previousState = data;
});


