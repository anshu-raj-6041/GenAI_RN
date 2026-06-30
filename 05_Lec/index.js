import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({});

// crypto currency tool
async function cryptoCurrency({ coin }) {
    const response = await fetch(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=inr&ids=${coin}`)
    const data = await response.json();

    console.log(data);
    return data;

}
// cryptoCurrency({ coin: "bitcoin" });



// weather tool
async function weatherInformation({ city }) {
    const response = await fetch(`http://api.weatherapi.com/v1/current.json?key=937c7a2745b944778b345939263006&q=${city}&aqi=no`)
    const data = await response.json();

    console.log(data);
    return data;

}
// weatherInformation({ city: "Patna" })


// cryptocurrency
const cryptoInfo = {
    name: "cryptoCurrency",
    description: "We can give you the current price of any cryptocurrency like bitcoin etc",
    parameters: {
        type: Type.OBJECT,
        properties: {
            coin: {
                type: Type.STRING,
                description: "It will be the name of the cryptocurrency like bitcoin"
            },

        },
        required: ['coin']
    }
}

const weatherInfo = {
    name: "weatherInformation",
    description: "You can get the current weather info of any city like London, Goa etc",
    parameters: {
        type: Type.OBJECT,
        properties: {
            city: {
                type: Type.STRING,
                description: "Name of the city for which I have to fetch weather info like London, Goa etc"
            }
        },
        required: ['city']
    }
}

const tools = [{
    cryptoInfo,
    weatherInfo
}]

const History = [];

async function runAgent() {
    while (true) {
        const result = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: History,
            config: { tools }
        });

        if (result.functionCalls && result.functionCalls.length > 0) {
            const functionCall = result.functionCalls[0];
            const { name, args } = functionCall;

            if (name == "cryptoCurrency") {
                const response = await cryptoCurrency(args);
            }
            else if (name == "weatherInformation") {
                const response = await weatherInformation(args);

            }
        }
        else {
            console.log(result.text);

        }
    }

}