
const oauth = async ({
    email,
    uuid = "",
    password = "",
    first_name = "",
    last_name = "",
    image = "",
    auth_provider = "NA",
    otp_id = "",
    mobile = ""
}) => {
    const service_url =
        `${process.env.NEXT_PUBLIC_LEADSTOR_REST}/services/leadstor`;

    const payload = {
        uuid,
        email,
        fname: first_name,
        lname: last_name,
        auth_mode: auth_provider,
        password,
        image
    };

    // Include OTP verification details for WhatsApp login.
    if (auth_provider === "WHATSAPP") {
        payload.otp_id = otp_id;
        payload.mobile = mobile;
    }

    try {
        console.log("LeadStor OAuth request:", {
            email,
            auth_provider,
            otp_id: auth_provider === "WHATSAPP" ? otp_id : undefined,
            mobile: auth_provider === "WHATSAPP" ? mobile : undefined
        });

        const response = await fetch(`${service_url}/oauth`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload),
            cache: "no-store"
        });

        const responseText = await response.text();

        let result;
        try {
            result = JSON.parse(responseText);
        } catch {
            throw new Error(
                `LeadStor API returned invalid JSON. HTTP ${response.status}`
            );
        }

        console.log("LeadStor OAuth response:", {
            status: response.status,
            result
        });

        if (!response.ok) {
            throw new Error(
                result.error || result.message ||
                `Authentication failed (${response.status})`
            );
        }

        return result;

    } catch (error) {
        console.error("OAuth error:", error);
        return {
            error: error.message || "An unknown error occurred"
        };
    }
};


export default oauth;