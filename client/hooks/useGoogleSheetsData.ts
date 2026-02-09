import { useState, useEffect } from "react";

export interface SheetRow {
  [key: string]: string | number | null | undefined;
}

export interface UseGoogleSheetsDataResult {
  data: SheetRow[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useGoogleSheetsData(apiUrl: string): UseGoogleSheetsDataResult {
  const [data, setData] = useState<SheetRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDataWithRetry = async (
    retries: number = 3,
    delay: number = 1000,
  ): Promise<void> => {
    for (let attempt = 0; attempt < retries; attempt++) {
      let timeoutId: NodeJS.Timeout | null = null;
      try {
        console.log(
          `Attempt ${attempt + 1}/${retries} - Fetching from Google Apps Script...`,
        );
        console.log(`URL: ${apiUrl}`);

        const controller = new AbortController();
        timeoutId = setTimeout(() => {
          console.warn(`Timeout on attempt ${attempt + 1}`);
          controller.abort();
        }, 60000); // 60 second timeout

        const response = await fetch(apiUrl, {
          signal: controller.signal,
          method: "GET",
          mode: "cors",
          headers: {
            Accept: "application/json",
          },
        });

        console.log(`Response status: ${response.status} ${response.statusText}`);
        console.log(`Response headers:`, {
          contentType: response.headers.get("content-type"),
          contentLength: response.headers.get("content-length"),
        });

        if (timeoutId) clearTimeout(timeoutId);

        if (!response.ok) {
          const contentType = response.headers.get("content-type");
          let errorData: any = {};
          let responseText = "";

          try {
            responseText = await response.text();
            console.log(`Response body: ${responseText.substring(0, 500)}`);

            if (contentType?.includes("application/json")) {
              errorData = JSON.parse(responseText);
            }
          } catch (e) {
            console.error("Could not parse response:", e);
          }

          const errorMsg = `Google Apps Script returned ${response.status} ${response.statusText}. URL: ${apiUrl}`;
          console.error(errorMsg, errorData);
          throw new Error(
            errorData.error || errorMsg,
          );
        }

        const result = await response.json();

        // Ensure result is an array
        const rows = Array.isArray(result) ? result : result.data || [];
        setData(rows);
        setError(null);
        console.log(
          `Successfully loaded ${rows.length} rows from Google Sheets on attempt ${attempt + 1}`,
        );
        return; // Success, exit retry loop
      } catch (err) {
        if (timeoutId) clearTimeout(timeoutId);

        let errorMessage = "Failed to fetch data";
        let isNetworkError = false;

        if (err instanceof Error) {
          if (err.name === "AbortError") {
            errorMessage =
              "Request timeout - the Google Sheets service is taking too long to respond.";
          } else if (
            err.message.includes("Failed to fetch") ||
            err.message.includes("CORS")
          ) {
            errorMessage = `Network/CORS error: ${err.message}`;
            isNetworkError = true;
          } else {
            errorMessage = err.message;
          }
        }

        const isLastAttempt = attempt === retries - 1;
        console.error(
          `Attempt ${attempt + 1}/${retries} - ${errorMessage}`,
          err,
        );

        if (isLastAttempt) {
          // All retries exhausted
          let finalError = errorMessage;

          if (apiUrl.includes("script.google.com")) {
            finalError = `Cannot connect to Google Apps Script.

Troubleshooting steps:
1. Verify the Google Apps Script is deployed as a "Web app"
2. Check deployment settings: "Who has access" should be "Anyone" or "Anyone with the link"
3. The script must have a doGet() function for data retrieval
4. Try opening the URL directly in your browser to see if it responds
5. Check the Google Apps Script deployment URL is correct

Current URL: ${apiUrl}

Error: ${errorMessage}`;
          }

          setError(finalError);
          setData([]);
        } else {
          // Wait before retrying with exponential backoff
          const waitTime = delay * Math.pow(2, attempt);
          console.log(`Retrying in ${waitTime}ms...`);
          await new Promise((resolve) => setTimeout(resolve, waitTime));
        }
      }
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchDataWithRetry().finally(() => setLoading(false));
  }, [apiUrl]);

  const refetch = async () => {
    setLoading(true);
    await fetchDataWithRetry().finally(() => setLoading(false));
  };

  return { data, loading, error, refetch };
}
