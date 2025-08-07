interface TransactionItem {
  name: string;
  quantity: number;
  price: number;
}

export interface Transaction {
  items: TransactionItem[];
  createdAt: Date;
  operation: "subtract" | "add";
}

interface LowPerformingProduct {
  product: string;
  totalSales: number;
  insight: string;
  suggestedStrategy: string;
  howToMarket: string[];
  possibleBundle: string;
}

interface SalesAnalysisResponse {
  lowPerforming: LowPerformingProduct[];
}

const API_BASE_URL = 'https://ai-tools.rev21labs.com/api/v1';
const API_KEY = 'NWRmMGU0NWItZjYyMy00YjYyLTkxMTYtZDBiOTBhMjNhZDQ0';

const ANALYSIS_PROMPT = `You are a strategic assistant helping small store owners analyze their sales data and apply real-world techniques to improve their inventory turnover.
You'll be given a list of transaction objects. Each transaction contains:
items: array of purchased items (name, quantity, price)

createdAt: date of transaction

operation: string flag ("subtract" means it's a sale; "add" means it's a restock and must be ignored)

Tasks:
Only analyze transactions where operation: "subtract".

Count total units sold per product.

Identify the least-selling or underperforming products.

Identify the top-selling product(s).

For each low-performing product, return:

Total Sales

Insight (why it's not selling well)

Suggested Strategy (summary of approach)

Step-by-step strategy to increase sales (howToMarket)

Suggested bundle using a top-selling item

Be strict on comparison on prices. Compare all to get the accurate value starting from loweset to highest. If a product has no sales, it should be included as well with 0 total sales (with ratio to stocks).

Make sure to return at least 3 low-performing products in the analysis and please no escape characters. Please follow the given format below correctly without notes.

Output Format:
Return your response as a JSON object with this structure:
{
  "lowPerforming": [
    {
      "product": "string",
      "totalSales": number,
      "insight": "string",
      "suggestedStrategy": "string",
      "howToMarket": ["step 1", "step 2", "..."],
      "possibleBundle": "string"
    },
    {
      "product": "string",
      "totalSales": number,
      "insight": "string",
      "suggestedStrategy": "string",
      "howToMarket": ["step 1", "step 2", "..."],
      "possibleBundle": "string"
    }
  ]
}

Analyze this data:`;

const SAMPLE_TRANSACTIONS = `const transactions = [
  {
    items: [
      { name: 'milk', quantity: 2, price: 18 },
      { name: 'bread', quantity: 1, price: 12 }
    ],
    createdAt: new Date('2025-08-01'),
    operation: "subtract"
  },
  {
    items: [
      { name: 'eggs', quantity: 1, price: 8 },
      { name: 'bread', quantity: 1, price: 12 }
    ],
    createdAt: new Date('2025-08-02'),
    operation: "subtract"
  },
  {
    items: [
      { name: 'milk', quantity: 1, price: 18 },
      { name: 'butter', quantity: 1, price: 25 }
    ],
    createdAt: new Date('2025-08-03'),
    operation: "subtract"
  },
  {
    items: [
      { name: 'milk', quantity: 1, price: 18 }
    ],
    createdAt: new Date('2025-08-04'),
    operation: "subtract"
  }
];`;

export async function analyzeSalesData(transactions?: Transaction[]): Promise<SalesAnalysisResponse> {
  try {
    let transactionData = SAMPLE_TRANSACTIONS;
    
    // If custom transactions are provided, format them
    if (transactions && transactions.length > 0) {
      transactionData = `const transactions = ${JSON.stringify(transactions, null, 2)};`;
    }

    const fullPrompt = `${ANALYSIS_PROMPT}\n${transactionData}`;

    // First, we need to create a session (you might need to implement this)
    // For now, we'll use a static session ID or generate one
    const sessionId = `sales-analysis-${Date.now()}`;

    const response = await fetch(`${API_BASE_URL}/ai/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
        'session-id': sessionId
      },
      body: JSON.stringify({
        content: fullPrompt
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Sales analysis error:', response.status, response.statusText, errorText);
      throw new Error(`Sales analysis failed: ${response.status} ${response.statusText} - ${errorText}`);
    }

    const result = await response.json();
    console.log('Raw API response:', result);
    
    // The chat API returns { "content": "response text" }
    if (result.content) {
      try {
        // Try to parse the content as JSON
        const parsedContent = JSON.parse(result.content);
        if (parsedContent.lowPerforming) {
          return parsedContent;
        }
      } catch (parseError) {
        console.log('Content is not JSON, trying to extract JSON from text');
        
        // Try to extract JSON from the text response
        const jsonMatch = result.content.match(/\{[\s\S]*?"lowPerforming"[\s\S]*?\}/);
        if (jsonMatch) {
          try {
            console.log("JSON match:", jsonMatch[0]);
            const extractedJson = JSON.parse(jsonMatch[0]);
            if (extractedJson.lowPerforming) {
              return extractedJson;
            }
          } catch (extractError) {
            console.error('Failed to parse extracted JSON:', extractError);
          }
        }
        
        // If we can't parse as JSON, return a structured response with the text content
        return {
          lowPerforming: [{
            product: "Analysis Result",
            totalSales: 0,
            insight: result.content,
            suggestedStrategy: "Review the analysis provided",
            howToMarket: ["Check the full analysis above"],
            possibleBundle: "See recommendations in the analysis"
          }]
        };
      }
    }
    
    throw new Error('Unexpected response format from sales analysis API');

  } catch (error) {
    console.error('Error analyzing sales data:', error);
    throw error;
  }
}

export async function analyzeSalesDataWithCustomTransactions(transactions: Transaction[]): Promise<SalesAnalysisResponse> {
  return analyzeSalesData(transactions);
}

export async function analyzeSampleData(): Promise<SalesAnalysisResponse> {
  return analyzeSalesData();
}
