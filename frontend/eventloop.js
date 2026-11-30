console.log("start");
setTimeout(() => {
    console.log("execute");
},2000);
console.log("end");
// setTimeout is a function that takes two arguments: a callback function and a delay in milliseconds. In this case, the callback function logs "execute" to the console after a delay of 2000 milliseconds (2 seconds). The code will log "start" immediately, then "end", and finally "execute" after the delay.
//setTimeout is asynchronous, meaning it does not block the execution of the code that follows it. The event loop will continue to run and execute other code while waiting for the timeout to complete.

//microtask queue is a queue that holds microtasks, which are tasks that are executed after the current task completes and before the next task in the event loop. Microtasks include promises and mutation observers. The microtask queue is processed after the current task completes and before the next task in the event loop. This means that if there are any microtasks in the queue, they will be executed before the next task in the event loop is executed.
//macrotask queue is a queue that holds macrotasks, which are tasks that are executed after the current task completes and after the microtask queue has been processed. Macrotasks include setTimeout, setInterval, and I/O operations. The macrotask queue is processed after the microtask queue has been processed and before the next task in the event loop is executed. This means that if there are any macrotasks in the queue, they will be executed after the microtasks have been executed and before the next task in the event loop is executed.

console.log("1. Sync start");

setTimeout(() => {
  console.log("2. Macrotask (setTimeout)");
}, 0);

Promise.resolve().then(() => {
  console.log("3. Microtask (Promise)");
});

console.log("4. Sync end");

//first execute the microtask and then the macrotask will be execute and then setTimeout will be executed after the microtask is completed.

