/**
 * Diagnostic utility to test Google Apps Script endpoints
 * Use this in your browser console to debug connection issues
 */

export async function testGoogleAppsScriptEndpoint(url: string) {
  console.log("====== Testing Google Apps Script Endpoint ======");
  console.log(`URL: ${url}`);
  console.log("...");

  try {
    const response = await fetch(url, {
      method: "GET",
      mode: "cors",
      headers: {
        Accept: "application/json",
      },
    });

    console.log(`Status: ${response.status} ${response.statusText}`);
    console.log("Headers:", {
      contentType: response.headers.get("content-type"),
      contentLength: response.headers.get("content-length"),
      accessControlAllowOrigin: response.headers.get(
        "access-control-allow-origin",
      ),
    });

    const text = await response.text();
    console.log(`Response (first 1000 chars): ${text.substring(0, 1000)}`);

    if (response.ok) {
      try {
        const json = JSON.parse(text);
        console.log("Parsed JSON:", json);
        console.log("✓ Endpoint is working!");
        return { success: true, data: json };
      } catch (e) {
        console.warn("Response is not valid JSON:", e);
        return { success: false, error: "Response is not JSON" };
      }
    } else {
      console.error(
        `✗ Endpoint returned error: ${response.status} ${response.statusText}`,
      );
      return { success: false, error: `${response.status} ${response.statusText}` };
    }
  } catch (error) {
    console.error("✗ Failed to connect to endpoint:", error);
    if (error instanceof TypeError && error.message.includes("Failed to fetch")) {
      console.error(
        "CORS or network error. The endpoint might not be deployed or accessible.",
      );
    }
    return { success: false, error: error instanceof Error ? error.message : String(error) };
  }
}

// Export a command for easy testing in browser console
if (typeof window !== "undefined") {
  (window as any).testGoogleAppsScript = testGoogleAppsScriptEndpoint;
  console.log(
    "You can now test your Google Apps Script endpoints using: testGoogleAppsScript('YOUR_URL')",
  );
}
