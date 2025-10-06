let currenciesObj = document.getElementById("currency");
let amountObj = document.getElementById("amount");
let resultObj = document.getElementById("result");
const myChart = document.getElementById("myChart");
let chart;

populateCurrencies();

async function fetchCurrencies() 
{
    try 
    {
        const res = await fetch("https://mindicador.cl/api/");
        const data = await res.json();
        const currencies = [
            data.dolar,
            data.euro,
            data.libra_cobre
        ]
         resultObj.style.color = "white";
        return currencies;
    }
    catch (error) {
        console.error("Error fetching currencies:", error);
        resultObj.style.color = "red";
        resultObj.innerHTML = "Error fetching currencies. Error message: " + error.message;
        return [];
    }
}

async function populateCurrencies()
{
    const currencies = await fetchCurrencies();

    let innerHTMLcurrenciesObj = "";
    for (let i = 0; i < currencies.length; i++) {
        innerHTMLcurrenciesObj += `
            <option value="usd">${currencies[i]["nombre"]}</option>
        `;
    }

    currenciesObj.innerHTML = innerHTMLcurrenciesObj;
    currenciesObj.selectedIndex = 0;
    convertCurrency();
}

async function convertCurrency()
{
    const currencies = await fetchCurrencies();
    const selectedCurrency = currencies[currenciesObj.selectedIndex];
    const amount = parseFloat(amountObj.value);
    const result = amount / selectedCurrency.valor;
    resultObj.innerHTML = `Resultado: $${result.toFixed(2)}`;
    getAndCreateDataToChart();
    renderGrafica();
}

async function getAndCreateDataToChart() 
{
    const currencies = await fetchCurrencies();
    const res = await fetch(`https://mindicador.cl/api/${currencies[currenciesObj.selectedIndex].codigo}`);
    const json = await res.json();
    let labels = json.serie.map((item) => {
        return item.fecha;
    }).slice(0, 10).reverse();

    let data = json.serie.map((item) => {
        return Number(item.valor);
    }).slice(0, 10).reverse();

    const datasets = [
        {
            label: "Historial últimos 10 días",
            borderColor: "rgb(255, 99, 132)",
            data
        }
    ];
    
    return { labels, datasets };
}

async function renderGrafica() 
{
     if (chart) {
        chart.destroy();
    }

    const data = await getAndCreateDataToChart();
    const config = {
        type: "line",
        data
    };
    
    myChart.style.backgroundColor = "white";
    chart = new Chart(myChart, config);
}
