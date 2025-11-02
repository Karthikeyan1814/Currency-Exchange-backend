const express= require("express");
const axios =require("axios");

const app=express();

const source=["https://api.exchangerate-api.com/v4/latest/USD",
    "https://api.fxratesapi.com/latest?base=USD",
    "https://open.er-api.com/v6/latest/USD"]

let quotes=[];

async function fetchQuotes(){
    try{
        const responses=await Promise.all(source.map(url=>axios.get(url)));

        quotes=responses.map((res,i)=>({
            source:source[i],
            base:res.data.base,
            rates:res.data.rates,
            buy_price:Number(res.data.rates.BRL || res.data.rates.ARS )*0.995,
            sell_price:Number(res.data.rates.BRL ||res.data.rates.ARS )*1.005
        }));// we store the data to quotes  obj in array formate

       

    }catch(error){
        console.log("Somthing went wrong while fetching the data from api ❌",error)
    }
}
app.listen(3000,()=>console.log("Server start on port 3000 ✅"))
fetchQuotes();
setInterval(fetchQuotes, 60000);// calls after 60s

// send the json to quotes end point 
app.get("/quotes",(req, res)=>{
    res.json(quotes);// send data in json 
});

app.get("/average",(req ,res)=>{
    if(quotes.length===0){
        return res.json({message:"No data in the quotes "})
    }

    const avgBuy=quotes.reduce((sum,q)=>sum + q.buy_price,0)/quotes.length;

    const avgsell=quotes.reduce((sum,q)=>sum+q.sell_price,0)/quotes.length;

    res.json({
        message:"Here is the average value of buy and sell price",
        avg_buy_price:avgBuy.toFixed(2),
        avg_sell_price:avgsell.toFixed(2)
    })
})

app.get("/slippage",(req,res)=>{

     if(quotes.length===0){
        return res.json({message:"No data in the quotes "})
    }

    const avgBuy=quotes.reduce((sum,q)=>sum + q.buy_price,0)/quotes.length;

    const avgsell=quotes.reduce((sum,q)=>sum+q.sell_price,0)/quotes.length;

    const slippage=quotes.map((q)=>({
        source:q.source,
        buy_price_slippage:((q.buy_price-avgBuy)/avgBuy).toFixed(4),
        sell_price_slippage:((q.sell_price-avgsell)/avgsell).toFixed(4)
    }))

    res.json({message:" Here is the Slippage data",slippage})
})