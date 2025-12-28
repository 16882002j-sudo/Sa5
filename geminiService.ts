/**
 * Generates a virtual try-on image by calling the backend API.
 * 
 * @param personImageBase64 Base64 string of the person's image
 * @param clothImageBase64 Base64 string of the clothing image
 * @returns The generated image base64 data
 */
export const generateVirtualTryOn = async (
  personImageBase64: string,
  clothImageBase64: string
): Promise<string> => {
  try {
    // Call our own Vercel Serverless Function
    // This solves CORS and Geoblocking issues
    const response = await fetch('/api/tryon', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        personImage: personImageBase64,
        clothImage: clothImageBase64,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      // Re-throw errors from the server to be caught by the UI handler
      const errorDetails = data.details || data.error || "Unknown server error";
      
      // Reconstruct specific error messages for the UI
      if (response.status === 429 || errorDetails.includes("quota") || errorDetails.includes("429")) {
         throw new Error("429 Resource Exhausted"); // This keyword triggers the UI friendly message
      }
      
      throw new Error(errorDetails);
    }

    if (data.result) {
      return data.result;
    }

    throw new Error("Invalid response from server");

  } catch (error: any) {
    console.error("Try-On Service Error:", error);
    
    const errorMsg = error.message || error.toString();
    
    // Maintain the same user-friendly error logic as before
    if (errorMsg.includes("429") || errorMsg.includes("quota") || errorMsg.includes("RESOURCE_EXHAUSTED")) {
      throw new Error("⚠️ Server Busy: Free tier usage limit reached. Please wait 1-2 minutes and try again.");
    }

    if (errorMsg.includes("SAFETY")) {
      throw new Error("⚠️ Safety Block: The image could not be processed due to safety filters. Try a different image.");
    }

    throw new Error("Processing failed. Please check your connection and try again.");
  }
};