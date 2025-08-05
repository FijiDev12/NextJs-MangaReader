

import React from "react";
import { useAppDispatch } from "../redux/hook";
import { getPaymentUrl, getPaymentUrlPaynet, setMessage, setOpen, setSeverity } from "../redux/slice/paymentSlice";
import { useRouter } from "next/navigation";
import formatNumber from "../tools/formatNumber";
import removedLeadingZero from "../tools/removedLeadingZero";

export default function () {
    const appDispatch = useAppDispatch();
    const router = useRouter();
    
    const handlePayment = (
        e: React.MouseEvent<HTMLButtonElement, MouseEvent>, 
        pick: string, 
        data: any
    ) => {
        e.preventDefault();
        if(pick === 'fp') {
            let preset: string | undefined
            let merchantKey: string | undefined
            let paymentURL: string | undefined

            if(data.env.toString().toLowerCase() === "sta") {
                paymentURL = process.env.NEXT_PUBLIC_FP_PAYMENT_STA
                if(data.productID.toString().toLowerCase() === 'bp') {
                    preset = process.env.NEXT_PUBLIC_FP_PRESET_BP_STA
                    merchantKey = process.env.NEXT_PUBLIC_FP_MERCHANT_KEY_BP_STA
                }
                else if(data.productID.toString().toLowerCase() === 'fc') {
                    preset = process.env.NEXT_PUBLIC_FP_PRESET_FESTIVAL_STA
                    merchantKey = process.env.NEXT_PUBLIC_FP_MERCHANT_KEY_FESTIVAL_STA
                }
            }
            else if(data.env.toString().toLowerCase() === "prod") {
                paymentURL = process.env.NEXT_PUBLIC_FP_PAYMENT_PROD
                preset = process.env.NEXT_PUBLIC_FP_PRESET_FESTIVAL_PROD
                merchantKey = process.env.NEXT_PUBLIC_FP_MERCHANT_KEY_FESTIVAL_PROD
            }

            let body = {
                merchantKey: merchantKey,
                preset: preset,
                amount: formatNumber(data.amount, 2),
                ref: `${data.productID}-${data.transactionID}`,
                customer: removedLeadingZero(data.account),
                url: paymentURL
            }

            appDispatch(getPaymentUrl(body)).then(response => {
                appDispatch(setOpen(true))
                if(response.payload.status === "success") {
                    appDispatch(setMessage("Redirecting to Fortune Pay page..."))
                    appDispatch(setSeverity('success'))
                    router.push(response.payload.url_link)
                }
                else {
                    appDispatch(setSeverity('error'))
                    appDispatch(setMessage(response.payload.message))
                }
            })
        }
        else if(pick === 'paynet') {
            let paymentURL: string | undefined
            let redirectURL: string | undefined
            let apiKey: string | undefined
            let callBackURL: string | undefined
            let merchantID: string | undefined

            if(data.env.toString().toLowerCase() === "sta") {
                paymentURL = process.env.NEXT_PUBLIC_PN_PAYMENT_STA
                redirectURL = process.env.NEXT_PUBLIC_PN_REDIRECT_URL_STA
                merchantID = process.env.NEXT_PUBLIC_PN_MERCHANTID_STA
                callBackURL = process.env.NEXT_PUBLIC_PN_CALLBACKURL_STA
                apiKey = process.env.NEXT_PUBLIC_PN_APIKEY_STA
            }
            else if((data.env.toString().toLowerCase() === 'prod')){
                // paymentURL = process.env.NEXT_PUBLIC_PN_PAYMENT_PROD
                // redirectURL = process.env.NEXT_PUBLIC_PN_REDIRECT_URL_PROD
                // merchantID = process.env.NEXT_PUBLIC_PN_MERCHANTID_PROD
                // callBackURL = process.env.NEXT_PUBLIC_PN_CALLBACKURL_PROD
                // apiKey = process.env.NEXT_PUBLIC_PN_APIKEY_PROD
            }

            let body: any = {
                svcType: 'QRPH',
                amount: data.amount,
                refId: `${data.productID}-${data.transactionID}`,
                redirectUrl: redirectURL,
                emailAddress: data.email_address,
                mobileNo: removedLeadingZero(data.account),
                currency: 'PHP',
                url: paymentURL,
                apiKey: apiKey,
                merchantID: merchantID,
                callBackURL: callBackURL,
            }

            appDispatch(getPaymentUrlPaynet(body)).then(response => {
                console.log(response.payload)
                appDispatch(setOpen(true))
                
                if(response.payload.redirect) {
                    appDispatch(setMessage("Redirecting to Paynet QRPh page..."))
                    appDispatch(setSeverity('success'))
                    router.push(response.payload.redirect)
                }
                else {
                    appDispatch(setMessage(`${response.payload.msgText}. ${response.payload.fieldErrors[0]?.defaultMessage}`))
                    appDispatch(setSeverity('error'))
                }
            })
        }
    }

    return { handlePayment } as const
}