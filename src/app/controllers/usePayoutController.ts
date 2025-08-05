

import React from "react";
import { useAppDispatch } from "../redux/hook";
import { useRouter } from "next/navigation";
import removedLeadingZero from "../tools/removedLeadingZero";
import { payoutCheckUser, payoutMerchantBalance, payoutProcess } from "../redux/slice/payoutSlice";
import Swal from "sweetalert2";
import Encryption from "../tools/encrypt";
import { setMessage, setOpen, setSeverity } from "../redux/slice/paymentSlice";

export default function () {
    const appDispatch = useAppDispatch();
    const router = useRouter();
    
    const handlePayout = (
        e: React.MouseEvent<HTMLButtonElement, MouseEvent>, 
        pick: string, 
        data: any
    ) => {
        e.preventDefault();
        if(pick === 'fp') {
            let clientID: string | undefined
            let clientSecret: string | undefined
            let payoutURL: string | undefined

            if(data.env.toString().toLowerCase() === 'sta') {
                payoutURL = process.env.NEXT_PUBLIC_FP_PAYOUT_STA
                if(data.productID.toString().toLowerCase() === 'bp') {
                clientID = process.env.NEXT_PUBLIC_FP_PAYOUT_CLIENT_ID_BP_STA
                clientSecret = process.env.NEXT_PUBLIC_FP_PAYOUT_CLIENT_SECRET_BP_STA
                }
                else if(data.productID.toString().toLowerCase() === 'fc') {
                clientID = process.env.NEXT_PUBLIC_FP_PAYOUT_CLIENT_ID_FC_STA
                clientSecret = process.env.NEXT_PUBLIC_FP_PAYOUT_CLIENT_SECRET_FC_STA
                }
            }
            else if(data.env.toString().toLowerCase() === 'prod') {
                payoutURL = process.env.NEXT_PUBLIC_FP_PAYOUT_PROD
                clientID = process.env.NEXT_PUBLIC_FP_PAYOUT_CLIENT_ID_FC_PROD
                clientSecret = process.env.NEXT_PUBLIC_FP_PAYOUT_CLIENT_SECRET_FC_PROD
            }

            let bodyCheckUser: any = {
                customer_number: removedLeadingZero(data.account),
                clientID: clientID,
                clientSecret: clientSecret,
                url: payoutURL
            }

            appDispatch(payoutCheckUser(bodyCheckUser)).then(response => {
                console.log("check user:", response.payload)
                if(response.payload.code === 200) {
                    if(response.payload.data.user_exist) {
                        let bodyMerchantBalance: any = {
                            customer_number: removedLeadingZero(data.account),
                            clientID: clientID,
                            clientSecret: clientSecret,
                            url: payoutURL
                        }
                        appDispatch(payoutMerchantBalance(bodyMerchantBalance)).then(result => {
                            console.log("merchant balance:", result.payload)
                            if(result.payload.code === 200) {
                                let bodyPayoutProcess: any = {
                                    customer_number: removedLeadingZero(data.account),
                                    amount: data.amount,
                                    external_username: data.firstname,
                                    external_site: data.site,
                                    external_ref_code: `${data.productID}-${data.transactionID}`,
                                    clientID: clientID,
                                    clientSecret: clientSecret,
                                    url: payoutURL
                                }
                                const balance = result.payload.data.current_balance.replace(/[,]/g, '')
                                if(balance >= data.amount) {
                                    appDispatch(payoutProcess(bodyPayoutProcess)).then(res => {
                                        console.log("cashout process:", res.payload)
                                        if(res.payload.code === 200 && res.payload.status === "success") {
                                            let timerInterval: any
                                            Swal.fire({
                                                icon: 'success',
                                                title: "Withdrawal Successful",
                                                text: "Please wait... Redirecting to gaming lobby.",
                                                timerProgressBar: true,
                                                allowOutsideClick: false,
                                                timer: 5000,
                                                didOpen: () => {
                                                    Swal.showLoading();
                                                },
                                                willClose: () => {
                                                    clearInterval(timerInterval);
                                                }
                                            }).then((result) => {
                                                if (result.dismiss === Swal.DismissReason.timer) {
                                                    if(data.productID.toString().toUpperCase() === 'BP') {
                                                        router.push(data.successRedirectURL)
                                                    }
                                                    else {
                                                        router.push(`${data.successRedirectURL}/fortunepay?id=${Encryption(JSON.stringify(res.payload.data))}`)
                                                    }
                                                }
                                            })
                                        }
                                        else {
                                            appDispatch(setOpen(true))
                                            appDispatch(setMessage(res.payload.message))
                                            appDispatch(setSeverity('error'))
                                        }
                                    })
                                }
                                else {
                                    appDispatch(setOpen(true))
                                    appDispatch(setMessage('Insufficient merchant balance.'))
                                    appDispatch(setSeverity('error'))
                                }
                            }
                            else {
                                appDispatch(setOpen(true))
                                appDispatch(setMessage(result.payload.message))
                                appDispatch(setSeverity('error'))
                            }
                        })
                    }
                    else {
                        appDispatch(setOpen(true))
                        appDispatch(setMessage(response.payload.message))
                        appDispatch(setSeverity('error'))
                    }
                }
                else {
                    appDispatch(setOpen(true))
                    appDispatch(setMessage(response.payload.message))
                    appDispatch(setSeverity('error'))
                }
            })
        }
        else {
            appDispatch(setOpen(true))
            appDispatch(setMessage('Coming soon...'))
            appDispatch(setSeverity('success'))
        }
    }

    return { handlePayout } as const
}