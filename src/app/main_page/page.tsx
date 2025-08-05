'use client'
import React, { useState, useEffect, useRef } from 'react';
import { useResponsiveJSX } from '../components/useResponsiveTSX';
import {
	Box,
	Container,
	Typography,
	Button,
	Dialog,
	DialogTitle,
	DialogContent,
	DialogContentText,
	DialogActions,
	Slide,
	Table,
	TableContainer,
	Paper,
	TableCell,
	TableBody,
	TableHead,
	TableRow,
	TablePagination
} from "@mui/material";
import ReactPlayer from 'react-player';
import LatestVideo from '../live_feed/page';
import { useRouter } from "next/navigation";
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { LocalizationProvider, DateTimePicker } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import Backdrop from '@mui/material/Backdrop';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuIcon from '@mui/icons-material/Menu';
import MenuItem from '@mui/material/MenuItem';
import dayjs, { Dayjs } from 'dayjs';
import moment from 'moment-timezone';
import Image from 'next/image';
import Swal from 'sweetalert2';
import axios from 'axios';
import { aes_int_decrypt, aes_int_encrypt } from "../EncDec";
import { TransitionProps } from '@mui/material/transitions';
import { io } from 'socket.io-client';
import { useSearchParams } from 'next/navigation';

const socket = io(`${process.env.NEXT_PUBLIC_API_SOCKET}`, {
	transports: ['websocket'], // Example option: use WebSocket transport
	reconnection: true, // Reconnect automatically
});


const pages = ['Player History', 'Game History', 'Mechanics', 'Logout'];

interface playData {
	BetAmount: number,
	BetStatus: number,
	BetType: string,
	DateCreated: string,
	DateSettled: string,
	GameName: string,
	IPAddress: string,
	Idx: number,
	JackpotWinAmount: number,
	RoundId: string,
	Selection: string,
	SessionId: string,
	TransactionId: string,
	Username: string,
	WinAmount: number,


	outlet_idx: number,
	outlet_name: string,
	username: string,
	game_provider: string,
	game_id: string,
	game_name: string,
	game_bet_id: string,
	game_date: string,
	total_bets: number,
	total_wins: number,
	game_bet_type_selected: string,
	game_round_id: string
}

interface fplayData {
	total_bets: number,
	BetStatus: number,
	BetType: string,
	DateCreated: string,
	DateSettled: string,
	GameName: string,
	IPAddress: string,
	Idx: number,
	JackpotWinAmount: number,
	RoundId: string,
	game_bet_type_selected: string,
	SessionId: string,
	TransactionId: string,
	Username: string,
	WinAmount: number
}

interface gameData {
	GameName: string,
	RoundId: string,
	RoundResult: string,
	RoundStatus: number,
	DateCreated: string,
	DateClosed: string,
	DateDrawn: string,
	DateCancelled: string,
	CreatedBy: string,
	ClosedBy: string,
	DealtBy: string,
	DrawnBy: string,
	CancelledBy: string,
	ReasonMsg: string,
	WinnersCount: number,
	TotalWin: number
}

interface NetworkInformation extends EventTarget {
	downlink: number; // Mbps
	effectiveType: string; // 'slow-2g' | '2g' | '3g' | '4g'
	rtt: number; // Round-trip time in ms
	saveData: boolean;
}

const Transition = React.forwardRef(function Transition(
		props: TransitionProps & {
			children: React.ReactElement<any, any>;
		},
		ref: React.Ref<unknown>,
	) {
		return <Slide direction="up" ref={ref} {...props} />;
	});


const Game = () => {
	const searchParams = useSearchParams();
	const urlParams: any = searchParams.get('d');
	const urlPayload: any = JSON.parse(aes_int_decrypt(urlParams))
	const urlSession = urlPayload.token
	const urlGameName = urlPayload.gameName
	let gameIdx = 2
	const router = useRouter();
	const breakpoint = useResponsiveJSX([300,400,500,600,900,1200,1300,1900,2000]);
	const [isMounted, setIsMounted] = useState(false);
	const [selected, setSelected] = useState('');
	const [betAmount, setBetAmount] = useState(0);
	const [pulaBet, setPulaBet] = useState(0);
	const [putiBet, setPutiBet] = useState(0);
	const [roundLabel, setRoundLabel] = useState('Ended');

	const [pulaTotalBet, setPulaTotalBet] = useState(0);
	const [putiTotalBet, setPutiTotalBet] = useState(0);
	const [pulaPayout, setPulaPayout] = useState(0);
	const [putiPayout, setPutiPayout] = useState(0);
	const [openTime, setOpenTime] = useState(new Date(moment().subtract(1, 'week').tz('Asia/Singapore').format('YYYY-MM-DD HH:mm:ss')));
	const duration_Open = 32 * 1000; 

	

	const [playerDetails, setPlayerDetails] = useState([]);
	const [playerData, setPlayerData] = useState<playData[]>([]);
	const [FplayerData, setFPlayerData] = useState<fplayData[]>([]);
	const [F_CurrentRound, setF_CurrentRound] = useState<fplayData[]>([]);
	const [gameData, setGameData] = useState<gameData[]>([]);
	const [username, setUsername] = useState('');
	const [firstName, setFirstname] = useState('');
	const [mobileNumber, setMobileNumber] = useState('');
	const [balance, setBalance] = useState(0);
	const [wifi, setWifi] = useState(0);
	// const [winningSelection, setWinningSelection] = useState('');
	const [roundId, setRoundId] = useState('');
	const [ip, setIP] = useState('');
	const [isLoading, setIsLoading] = useState(true);
	const [disAllButton, setDisAllButton] = useState(true);

	// Navbar Hooks
	const [anchorElNav, setAnchorElNav] = React.useState<null | HTMLElement>(null);
	const [openPlayerHistory, setOpenPlayerHistory] = useState(false);
	const [openGameHistory, setOpenGameHistory] = useState(false);
	const [openMechanics, setOpenMechanics] = useState(false);

	const [dateFrom, setDateFrom] = useState<Dayjs | null>(dayjs());
	const [dateTo, setDateTo] = useState<Dayjs | null>(dayjs().add(1, 'day'));
	const formattedDateFrom = (dateFrom ?? dayjs()).format('YYYY-MM-DD HH:mm:ss');
	const formattedDateTo = (dateTo ?? moment().tz('Asia/Singapore').add(1, 'day')).format('YYYY-MM-DD HH:mm:ss');

	const videoRef = useRef<HTMLVideoElement | null>(null);

	// States for pagination
	const [page, setPage] = useState(0);
	const [rowsPerPage, setRowsPerPage] = useState(5);

	// Handle pagination changes
	const handleChangePage = (event: unknown, newPage: number) => {
		setPage(newPage);
	};

	const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
		setRowsPerPage(parseInt(event.target.value, 10));
		setPage(0);
	};

	// Slicing data based on pagination
	const paginatedData = playerData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);


	const isSessionStorageAvailable = () => {
		return typeof window !== 'undefined' && typeof window.sessionStorage !== 'undefined';
	  }

	// Open Timer
	const Timer = (startTime: any, duration: any) => {
		let output;
		const [remainingTime, setRemainingTime] = useState<number | null>(null);
		
		useEffect(() => {
		  const endTime = startTime.getTime() + duration;
	  
		  sessionStorage.setItem('timerEndTime', endTime.toString());
	  
		  const checkInterval = setInterval(() => {
			const currentTime = new Date().getTime();
			const savedEndTime = Number(sessionStorage.getItem('timerEndTime')) || endTime;
			const timeLeft = Math.max(0, savedEndTime - currentTime);
	  
			setRemainingTime(timeLeft);
	  
			if (timeLeft <= 0) {
			  clearInterval(checkInterval);
			  sessionStorage.removeItem('timerEndTime');
			}
			getTotalBet(roundId)
			
		  }, 1000);
		  
		  return () => clearInterval(checkInterval);
		}, [startTime, duration]);
		
		const remainingSeconds = (remainingTime ?? 0) / 1000;
	  
		  if (remainingTime !== null) {
			if (remainingTime > 0) {
			  output = `${remainingSeconds.toFixed(0)}:00`;
				
			} else {
				output = `00:00`;
			}
		  } else {
		  output = `Loading...`;
		  }
		  if (isSessionStorageAvailable()) {
			
		  }
		  return output;
	};

	const timerOut_Open = Timer(openTime, duration_Open);

	  useEffect(() => {
		if (timerOut_Open.split(':')[0] === '0') {
			getTotalBet(roundId)
		  sessionStorage.clear()
		}
	  }, [timerOut_Open]);

	// Socket for Rounds
	const socket_Idx = "1"
	const socket_DateFrom = "2024-09-12 06:00:00"
	const socket_DateTo = moment().tz('Asia/Singapore').format('YYYY-MM-DD HH:mm:ss');
	let winningSelection: any
	const socketRounds = ()=>{
		socket.emit("generate_get_games", { apiIdx2 : socket_Idx, gameIdx, socket_DateFrom, socket_DateTo  })
		socket.on("chamberone", (data) => {
			if(data.data[0].length === 0){
				window.location.reload();
			}
			winningSelection = data.data[0][0].RoundResult
			
			setOpenTime(new Date(moment(data.data[0][0].DateCreated).tz('Asia/Singapore').format('YYYY-MM-DD HH:mm:ss')))
			clearBet()
			
			if (data.data[0][0].RoundStatus === 0) {
				sessionStorage.setItem('setWinner', 'show');
				setRoundLabel('Open')
				setDisAllButton(false)
			} else if (data.data[0][0].RoundStatus === 1) {
				sessionStorage.setItem('setWinner', 'show');
				setRoundLabel('Close')
				setDisAllButton(true)
				clearBet()
			} else if (data.data[0][0].RoundStatus === 10) {
				sessionStorage.setItem('setWinner', 'show');
				setRoundLabel('Racing')
				setDisAllButton(true)
				clearBet()
			} else if (data.data[0][0].RoundStatus === 2) {
				setRoundLabel('Ended')
				setDisAllButton(true)
				clearBet()
				playerInfo()
				
			} else {
				setRoundLabel('Voided')
				setDisAllButton(true)
				clearBet()
			}
			setRoundId(data.data[0][0].RoundId);
			getTotalBet(data.data[0][0].RoundId)
			setGameData(data.data[0])
		})
	}
	let globalNumber = ''
	const playerInfo = async () => {
		setIsLoading(true)
		if(urlSession.length < 36){
			let timerInterval: NodeJS.Timeout;
				Swal.fire({
			    title: 'Something went wrong loging out...',
			    icon: 'success',
			    timer: 2000,
			    customClass: {
			      popup: 'custom-swal-default',
			    },
			    timerProgressBar: true,
			    didOpen: () => {
			      Swal.showLoading();
	
			      const timer = Swal.getPopup()?.querySelector('b') as HTMLElement;
			      if (timer) {
			        timerInterval = setInterval(() => {
			          const timeLeft = Swal.getTimerLeft();
			          if (timeLeft !== undefined) {
			            timer.textContent = `${timeLeft}`;
			          }
			        }, 100);
			      }
			    },
			    willClose: () => {
			      clearInterval(timerInterval);
			    },
				}).then((result) => {
					if (result.dismiss === Swal.DismissReason.timer) {
					// Timer dismissed
					router.push(`/`);
					}
		
						
				});
		}else{

		
			const session = {
				account_session_id: urlSession
			};
			const jsonString = JSON.stringify(session);
			const encryptedData = aes_int_encrypt(jsonString);
			try {
				const res = await axios.post("/festivalAPI/loginSession", {
					data: encryptedData,
				});
				setIsLoading(false);
				if(res.data.message[0].idx < 0){
					let timerInterval: NodeJS.Timeout;
					Swal.fire({
					title: 'Logout...',
					icon: 'success',
					timer: 2000,
					customClass: {
					popup: 'custom-swal-default',
					},
					timerProgressBar: true,
					didOpen: () => {
					Swal.showLoading();
		
					const timer = Swal.getPopup()?.querySelector('b') as HTMLElement;
					if (timer) {
						timerInterval = setInterval(() => {
						const timeLeft = Swal.getTimerLeft();
						if (timeLeft !== undefined) {
							timer.textContent = `${timeLeft}`;
						}
						}, 100);
					}
					},
					willClose: () => {
					clearInterval(timerInterval);
					},
					}).then((result) => {
						if (result.dismiss === Swal.DismissReason.timer) {
						// Timer dismissed
						router.push(`/`);
						}
			
							
					});
				}else{
					setPlayerDetails(res.data.message[0])
					globalNumber = res.data.message[0].contact_no
					setUsername(res.data.message[0].username)
					setFirstname(res.data.message[0].first_name)
					setMobileNumber(res.data.message[0].contact_no)
					setBalance(res.data.message[0].account_balance)
					setTimeout(() => generalPlayerHistory(roundId,res.data.message[0].contact_no), 3000);
				}
			} catch (error) {
				console.error(error);
			}
		}
	};

	const handleChoice = (choice: string) => {
		if (betAmount === 0) {
			Swal.fire({
				title: 'No Bet Amount Selected',
				text: 'Please select a bet amount before choosing a color.',
				icon: 'warning',
				confirmButtonText: 'OK',
			});
			return;
		}

		if (selected === choice) {
			// Increment the bet amount for the selected option
			if (choice === 'Pula') {
				setPulaBet(pulaBet + betAmount);
			} else {
				setPutiBet(putiBet + betAmount);
			}
		} else {
			// Clear the bet amount for the previously selected option
			if (selected === 'Pula') {
				setPulaBet(0);
			} else if (selected === 'Puti') {
				setPutiBet(0);
			}

			// Update bet amount for the newly selected option
			if (choice === 'Pula') {
				setPulaBet(betAmount);
			} else {
				setPutiBet(betAmount);
			}

			setSelected(choice);
		}

	};

	const getIP = async () => {
		const res = await axios.get("https://api.ipify.org/?format=json");
		setIP(res.data.ip);
	};

	const handleBetAmount = (amount: number) => {
		setBetAmount(amount);
	};

	const placeBet = async ()=>{
		setIsLoading(true)
		const betID = uuidv4()
		if(balance > 5){
		const round = {
			"amount": `${(pulaBet + putiBet)}00`,
			"betID": betID,
			"betType": `${selected}`,
			"currency": "PHP",
			"gameID": urlGameName,
			"gameRoundID": `${roundId}`,
			"ip": `${ip}`,
			"playerID": `${mobileNumber}`,
			"token": `${urlSession}`,
			"type": "bet"
		};
		const inventory = {
			"p_MobileNo": `${mobileNumber}`,
			"p_SessionId": `${urlSession}`,
			"p_GameIdx": gameIdx,
			"p_RoundId": `${roundId}`,
			"p_TransactionId": betID,
			"p_Selection": `${selected}`,
			"p_BetAmount": `${(pulaBet + putiBet)}`, 
			"p_IPAddress": `${ip}`,
			"p_BetType": "PICK_1",
			"p_GameId": betID
		};
		try {
			const res = await axios.post("/festivalAPI/bet_debit", {
				data: round,
			});
			Swal.fire({
				title: 'Successfully Placed',
				icon: 'success'
			})
			clearBet()
			playerInfo()
			setIsLoading(false)
		} catch (error) {
			console.error(error);
			setIsLoading(false)
		}
		try {
			const res = await axios.post("/api/placeBet", {
				data: inventory,
			});
			clearBet()
			setIsLoading(false)
		} catch (error) {
			console.error(error);
			setIsLoading(false)
		}
	}else{
		Swal.fire({
			title: 'Insufficient Balance',
			icon: 'warning'
		})
	}

	};

	const ReBet = async () => {
		generalPlayerHistory(roundId,mobileNumber)
		setF_CurrentRound(FplayerData.filter((item: any) => item.RoundId === roundId))

		if(roundLabel !== 'Open'){
			Swal.fire({
				icon: "warning",
				title: "Please wait for the round to open",
				confirmButtonText: "Okay",
				customClass: {
					popup: 'logout_swal'
				}
			})
		}else if(FplayerData.length === 0){
			// Swal.fire({
			// 	icon: "warning",
			// 	title: "There is no previous bet",
			// 	confirmButtonText: "Okay",
			// 	customClass: {
			// 		popup: 'logout_swal'
			// 	}
			// })
			
		}else{
			const betID = uuidv4()
			const round = {
				"amount": `${FplayerData[0].total_bets}00`,
				"betID": betID,
				"betType": `${FplayerData[0].game_bet_type_selected}`,
				"currency": "PHP",
				"gameID": urlGameName,
				"gameRoundID": `${roundId}`,
				"ip": `${ip}`,
				"playerID": `${mobileNumber}`,
				"token": `${urlSession}`,
				"type": "bet"
			};
			
			const inventory = {
				"p_MobileNo": `${mobileNumber}`,
				"p_SessionId": `${urlSession}`,
				"p_GameIdx": gameIdx,
				"p_RoundId": `${roundId}`,
				"p_TransactionId": `${betID}`,
				"p_Selection": `${FplayerData[0].game_bet_type_selected}`,
				"p_BetAmount": `${FplayerData[0].total_bets}`,
				"p_IPAddress": `${ip}`,
				"p_BetType": "PICK_1",
				"p_GameId": betID
			};
			Swal.fire({
				icon: "question",
				title: "Are you sure you want to Rebet?",
				html:
				`Selection:${FplayerData[0].game_bet_type_selected}<br>
				Amount:${FplayerData[0].total_bets}`,
				showCancelButton: true,
				confirmButtonText: "Yes",
				denyButtonText: `Cancel`,
				customClass: {
					popup: 'logout_swal'
				}
			}).then(async (result) => {
				if (result.isConfirmed) {
					setIsLoading(true);
					try {
						const res = await axios.post("/festivalAPI/bet_debit", {
							data: round,
						});
						clearBet()
						playerInfo()
						setIsLoading(false)
					} catch (error) {
						console.error(error);
						setIsLoading(false)
					}
					try {
						const res = await axios.post("/api/placeBet", {
							data: inventory,
						});
						Swal.fire({
							title: 'Successfully Placed',
							icon: 'success'
						})
						clearBet()
						playerInfo()
						setIsLoading(false)
					} catch (error) {
						console.error(error);
						setIsLoading(false)
					}
				}
			});
		}
	};


	const clearBet = () => {
		setPutiBet(0)
		setPulaBet(0)
		setBetAmount(0)
		setSelected('')
	}

	const handleConfirm = () => {
		if(roundLabel !== 'Open'){
			Swal.fire({
				icon: "warning",
				title: "Please wait for the round to open",
				confirmButtonText: "Okay",
				customClass: {
					popup: 'logout_swal'
				}
			})
		}else if (!selected || betAmount <= 0) {
			Swal.fire({
				title: 'Incomplete Bet',
				text: 'Please select a bet amount and a color before confirming.',
				icon: 'warning',
				confirmButtonText: 'OK',
			});
			return;
		}else{
			Swal.fire({
				title: 'Confirm Your Bet',
				text: `You have chosen ${selected} with a bet of ₱${pulaBet + putiBet}.`,
				icon: 'question',
				showCancelButton: true,
				confirmButtonText: 'Confirm',
				cancelButtonText: 'Cancel',
			}).then((result) => {
				if (result.isConfirmed) {
					placeBet()
				} else if (result.isDismissed) {
					console.log('Bet canceled');
				}
			});
		}



	};


	const uuidv4 = (): string => {
		const randomValues = crypto.getRandomValues(new Uint8Array(16));
		randomValues[6] = (randomValues[6] & 0x0f) | 0x40;
		randomValues[8] = (randomValues[8] & 0x3f) | 0x80;
		const hexArray = Array.from(randomValues, byte => byte.toString(16).padStart(2, '0'));
		return `${hexArray.slice(0, 4).join('')}-${hexArray.slice(4, 6).join('')}-${hexArray.slice(6, 8).join('')}-${hexArray.slice(8, 10).join('')}-${hexArray.slice(10, 16).join('')}`;
	};

	const generatePlayerHistory:any = async () =>{
		const history = {
			"username": globalNumber === ''? mobileNumber: globalNumber,
			"gameIdx": gameIdx,
			"datefrom": formattedDateFrom,
			"dateto": formattedDateTo
		};
		try {
			const res = await axios.post("/festivalAPI/playerHistory", {
				data: history,
			});
			const filteredData = res.data.filter((item: any) => item.game_id === urlGameName);
			setPlayerData(filteredData)
			setIsLoading(false)
			


		} catch (error) {
			console.error(error);
		}
	}

	const generalPlayerHistory = async (round: string, mobile: any) => {
	const history = {
		"username": globalNumber === ''? mobileNumber: globalNumber,
		"datefrom": '2024-09-12 06:00:00',
		"dateto": formattedDateTo
	};
	try {
		const res = await axios.post("/festivalAPI/playerHistory", {
			data: history,
		});
		
		const filteredData = res.data.filter((item: any) => item.game_round_id === round);
		
        setFPlayerData(res.data);
        setF_CurrentRound(filteredData);

        setTimeout(() => {
            winningAmount(filteredData);
        }, 2000);

        setIsLoading(false);


	} catch (error) {
		// console.error(error);
	}
    
	};


	const winningAmount = async (data:any) => {
		setIsLoading(true);
		let bet = 0;
		let winnings = 0;
		try {
			for (const row of data) {
				bet += row.total_bets;
				winnings += row.total_wins;
			}
		} catch (error) {
			console.error(error);
		} finally {
			setBetAmount(bet);
			const isWinnerVisible = sessionStorage.getItem('setWinner') === 'show';
			const isRoundEnded = roundLabel === 'Ended';
			if (isWinnerVisible && isRoundEnded && winningSelection !== null) {
				let timerInterval: NodeJS.Timeout;

				Swal.fire({
					title: 'Loading Result...',
					icon: 'success',
					timer: 3000,
					customClass: {
						popup: 'custom-swal-default',
					},
					// timerProgressBar: true,
					didOpen: () => {
						Swal.showLoading();

						const timer = Swal.getPopup()?.querySelector('b') as HTMLElement;
						if (timer) {
							timerInterval = setInterval(() => {
								const timeLeft = Swal.getTimerLeft();
								if (timeLeft !== undefined) {
									timer.textContent = `${timeLeft}`;
								}
							}, 100);
						}
					},
					willClose: () => {
						clearInterval(timerInterval);
					},
				}).then((result) => {
					if (result.dismiss === Swal.DismissReason.timer) {
						// Timer dismissed
					}

					const resultTitle = 'Winning Result';
					const winnerMessage = `<h3 style="color: white;">Winner:<br>${winningSelection}</h3>`;
					const gifUrl = `/images/general/coins.gif`
					const rainingCoinsBg = `rgba(0, 0, 0, 0.5),
								url('${gifUrl}')
								center center / cover
								no-repeat
								fixed`;
					const resultHtml = winnings > 0
						? `<div style="display: flex; justify-content: center">
									<img src="${gifUrl}" alt="Winner Title Image" style="width: 50px; height: auto;" />
											<h4 style="color: white;">Congratulations<br>You have Won ₱${winnings.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</h4>
									<img src="${gifUrl}" alt="Winner Title Image" style="width: 50px; height: auto;" />
								<div/>
							`
						: `<h4 style="color: white;">Bet Again</h4>`;

					Swal.fire({
						title: resultTitle,
						html: `${winnerMessage}<br>${resultHtml}`,
						confirmButtonText: 'OK',
						timer: 5000,
						customClass: {
							popup: winnings > 0 ? 'custom-swal-won' : 'custom-swal-lose',
						},
						showConfirmButton: true,
						backdrop: `
					rgba(0, 0, 0, 0.5)
					${winnings > 0 ? `url('/images/general/coins.gif') center center / cover
								no-repeat
								fixed` : ''}
				`,
					});

					sessionStorage.setItem('setWinner', 'hide');
				});
			}

			setIsLoading(false);
		}
	};


	const openNavModal = (history: string)=>{
		if(history == 'Player History'){
			setOpenPlayerHistory(true);
		}else if(history == 'Game History'){
			setOpenGameHistory(true);
		}else if(history == 'Mechanics'){
			setOpenMechanics(true)
		}else if(history == 'Logout'){
			Swal.fire({
				icon: "question",
				title: "Do you want to go back to the lobby?",
				showCancelButton: true,
				confirmButtonText: "Yes",
				denyButtonText: `Cancel`,
				customClass: {
					popup: 'logout_swal'
				}
			}).then((result) => {
				if (result.isConfirmed) {
					const encryptedToken = aes_int_encrypt(urlSession)
					router.push(`/lobby?d=${encodeURIComponent(encryptedToken)}`);
				}
			});
		}
	};

	const getTotalBet = async (roundID : string) => {

		const round = {
			GameIdx: gameIdx,
			RoundId: roundID
		};
		try {
			const res = await axios.post("/api/getTotalBet", {
				data: round,
			});
			if(res.data.data.length > 0){
				if(res.data.data[0].Pula > 0 && res.data.data[0].Puti === 0){
					setPulaTotalBet(res.data.data[0].Pula)
					setPutiTotalBet(0)
				}else if(res.data.data[0].Puti > 0 && res.data.data[0].Pula === 0){
					setPulaTotalBet(0)
					setPutiTotalBet(res.data.data[0].Puti)
				}else if(res.data.data[0].Puti > 0 && res.data.data[0].Pula > 0){
					setPulaTotalBet(res.data.data[0].Pula)
					setPulaTotalBet(res.data.data[0].Puti)
					totalizator(res.data.data[0].Pula,res.data.data[0].Puti)
				}

			}else{
				setPulaTotalBet(0)
				setPutiTotalBet(0)
				setPulaPayout(0)
				setPutiPayout(0)
			}


		} catch (error) {
			console.error(error);
		}
	};
	const getRoundStatusLabel = (status: number): string => {
		switch (status) {
			case 0: return 'Open';
			case 1: return 'Close';
			case 10: return 'Racing';
			case 2: return 'Finished';
			default: return 'Voided';
		}
	};
	let Totalz: {
		selectionPula: any;
		selectionPuti: any;
		selectionATotalBets: number;
		selectionBTotalBets: number;
		totalA: number;
		totalB: number;
	}
	const totalizator = async (odd_1:number,odd_2:number) => {
		const round = {
			roundId : 1,
			selectionATotalBets : odd_1,
			selectionBTotalBets : odd_2,
			rakeValue : 20
		}
		try {
			const res = await axios.post("/api/totalizator", {
				data: round,
			});
			
			Totalz = {
				selectionPula : res.data.odds.selectionA,
				selectionPuti : res.data.odds.selectionB,
				selectionATotalBets : odd_1,
				selectionBTotalBets : odd_2,
				totalA: res.data.odds.selectionA * odd_1,
				totalB: res.data.odds.selectionB * odd_2
			}
		} catch (error) {
			console.error(error);
		} finally {
			setPulaTotalBet(Totalz.selectionATotalBets)
			setPutiTotalBet(Totalz.selectionBTotalBets)
			setPulaPayout(Totalz.totalA)
			setPutiPayout(Totalz.totalB)
		}
	}

	const handleOpenNavMenu = (event: React.MouseEvent<HTMLElement>) => {
		setAnchorElNav(event.currentTarget);
	};
	const handleCloseNavMenu = () => {
		setAnchorElNav(null);
	};


	const NavBar =()=>{
		return (
			<>
				<Box
					sx={{
						mX: 
						breakpoint === 9 ? 100 :
						breakpoint === 8 ? 75 :
						breakpoint === 7 ? 60 :
						breakpoint === 6 ? 50 :
						breakpoint === 5 ? 30 : 
						breakpoint === 4 ? 10 : 0,
						position: 'relative',
						width: '100%',
						background: 'red',
						borderRadius: '0 0 1rem 1rem',
						boxShadow: 'none',
					}}>
						<AppBar sx={{
							position: 'absolute',
							padding: '0.3rem',
							borderRadius: '0 0 1rem 1rem',
							background: 'linear-gradient(to bottom, #ffaa00, #d15700)',
							boxShadow: 'none',
						}}>
							<Box className="app-bar-inside">
								<Container maxWidth="xl">
										<Toolbar disableGutters>
											<Box 
												sx={{ flexGrow: 1, display: { xs: 'flex', md: 'flex', lg: 'flex', position: 'absolute', zIndex: '2' } }}>
													<IconButton
													size="large"
													aria-label="account of current user"
													aria-controls="menu-appbar"
													aria-haspopup="true"
													onClick={handleOpenNavMenu}
													color="inherit"
													>
													<MenuIcon />
													</IconButton>
													<Menu
													id="menu-appbar"
													anchorEl={anchorElNav}
													anchorOrigin={{
														vertical: 'bottom',
														horizontal: 'left',
													}}
													keepMounted
													transformOrigin={{
															vertical: 'top',
															horizontal: 'left',
													}}
													open={Boolean(anchorElNav)}
													onClose={handleCloseNavMenu}
													sx={{ display: 'block' }}
													>
													{pages.map((page) => (
															<MenuItem key={page} onClick={()=>{openNavModal(page)}}>
															<Typography sx={{ textAlign: 'center', fontSize: 'clamp(1rem, 2.5vw, 0.5rem)' }}>{page}</Typography>
															</MenuItem>
													))}
													</Menu>
											</Box>
											<Box sx={{ position: 'absolute', top: '0%', width: '100%', display: 'flex', justifyContent: 'center' }}>
													<Image
													src="/images/general/logo.gif"
													alt="Responsive Image"
													width={20}
													height={20}
													className='navbar_logo'
													// layout="responsive"
													/>
											</Box>
											<Box sx={{ flexGrow: 0, display: 'flex-end', width: '100%' }}>
												<Typography
														sx={{
															color: 'white',
															fontWeight: '700',
															fontSize: 'clamp(0.5rem, 2.5vw, 0.7rem)',
															display: 'flex',
															flexDirection: 'column',
															textAlign: 'end'
														}}
													>
														<span>{firstName}</span>
														<span>₱{balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
												</Typography>
											</Box>
										</Toolbar>
								</Container>
							</Box>
						</AppBar>
				</Box>
				{/* 47,649 */}
				{/* Player History */}
				<Dialog
					open={openPlayerHistory}
					TransitionComponent={Transition}
					keepMounted
					maxWidth="xl"
					aria-describedby="alert-dialog-slide-description"
					>
					<DialogTitle sx={{ color: '#FB7B1E' }}>{"Player History"}</DialogTitle>
					<DialogContent>
						<DialogContentText id="alert-dialog-slide-description" component="div">
						<Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, justifyContent: 'space-between', mb: 3 }}>
							<LocalizationProvider dateAdapter={AdapterDayjs}>
							<DemoContainer components={['DateTimeField']}>
								<DateTimePicker
								ampm={false}
								label="Date Time From"
								value={dateFrom}
								onChange={(newValue) => setDateFrom(newValue)}
								views={['year', 'month', 'day', 'hours', 'minutes', 'seconds']}
								format="YYYY-MM-DD HH:mm:ss"
								/>
							</DemoContainer>
							</LocalizationProvider>
							<LocalizationProvider dateAdapter={AdapterDayjs}>
							<DemoContainer components={['DateTimeField']}>
								<DateTimePicker
								ampm={false}
								label="Date Time To"
								value={dateTo}
								onChange={(newValue) => setDateTo(newValue)}
								views={['year', 'month', 'day', 'hours', 'minutes', 'seconds']}
								format="YYYY-MM-DD HH:mm:ss"
								/>
							</DemoContainer>
							</LocalizationProvider>
							<Button variant="contained" sx={{ background: '#FB7B1E' }} onClick={generatePlayerHistory}>
							Generate
							</Button>
						</Box>
						<TableContainer component={Paper}>
							<Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
							<TableHead>
								<TableRow sx={{ background: '#FB7B1E' }}>
								<TableCell sx={{ color: 'white' }}>Round Id</TableCell>
								<TableCell align="left" sx={{ color: 'white' }}>Selected</TableCell>
								<TableCell align="left" sx={{ color: 'white' }}>Bet Amount</TableCell>
								<TableCell align="left" sx={{ color: 'white' }}>Win Amount</TableCell>
								<TableCell align="left" sx={{ color: 'white' }}>Date</TableCell>
								</TableRow>
							</TableHead>
							<TableBody>
								{(!playerData || playerData.length === 0) ? (
								<TableRow>
									<TableCell colSpan={6} align="center">No data available</TableCell>
								</TableRow>
								) : (
								paginatedData.map((row, index) => (
									<TableRow key={index}>
									<TableCell>{row.game_round_id.split('-')[0]}</TableCell>
									<TableCell>{row.game_bet_type_selected}</TableCell>
									<TableCell>{row.total_bets}</TableCell>
									<TableCell>{row.total_wins}</TableCell>
									<TableCell>{moment.utc(row.game_date).tz('Asia/Singapore').format('YYYY-MM-DD HH:mm:ss')}</TableCell>
									</TableRow>
								))
								)}
							</TableBody>
							</Table>
							<TablePagination
							rowsPerPageOptions={[5, 10, 25]}
							component="div"
							count={playerData.length}
							rowsPerPage={rowsPerPage}
							page={page}
							onPageChange={handleChangePage}
							onRowsPerPageChange={handleChangeRowsPerPage}
							/>
						</TableContainer>
						</DialogContentText>
					</DialogContent>
					<DialogActions>
						<Button onClick={(e: React.MouseEvent<HTMLButtonElement>) => setOpenPlayerHistory(false)} sx={{ color: '#FB7B1E' }}>Close</Button>
					</DialogActions>
				</Dialog>
				{/* Game History */}
				<Dialog
					open={openGameHistory}
					TransitionComponent={Transition}
					keepMounted
					aria-describedby="alert-dialog-slide-description"
				>
					<DialogTitle sx={{ color: '#FB7B1E' }}>{"Game History"}</DialogTitle>
					<DialogContent>
						<div id="alert-dialog-slide-description"> {/* Replace DialogContentText with div */}
							<TableContainer component={Paper}>
								<Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
									<TableHead>
										<TableRow sx={{ background: '#FB7B1E' }}>
											<TableCell sx={{ color: 'white' }}>Round Id</TableCell>
											<TableCell align="left" sx={{ color: 'white' }}>Round Status</TableCell>
											<TableCell align="left" sx={{ color: 'white' }}>Round Result</TableCell>
											<TableCell align="left" sx={{ color: 'white' }}>Winners</TableCell>
											<TableCell align="left" sx={{ color: 'white' }}>Total Win</TableCell>
										</TableRow>
									</TableHead>
									<TableBody>
										{(!gameData || gameData.length === 0) ? (
											<TableRow>
												<TableCell colSpan={6} align="center">
													No data available
												</TableCell>
											</TableRow>
										) : (
											gameData.slice(0, 10).map((row, index) => (
												<TableRow key={index}>
													<TableCell>{row.RoundId.split('-')[0]}</TableCell>
													<TableCell>{getRoundStatusLabel(row.RoundStatus)}</TableCell>
													<TableCell>{row.RoundResult}</TableCell>
													<TableCell>{row.WinnersCount}</TableCell>
													<TableCell>{row.TotalWin}</TableCell>
												</TableRow>
											))
										)}
									</TableBody>
								</Table>
							</TableContainer>
						</div>
					</DialogContent>
					<DialogActions>
						<Button onClick={(e: React.MouseEvent<HTMLButtonElement>) => setOpenGameHistory(false)}>Close</Button>
					</DialogActions>
				</Dialog>
				{/* Mechanics */}
				<Dialog
					open={openMechanics}
					TransitionComponent={Transition}
					keepMounted
					aria-describedby="alert-dialog-slide-description"
				>
					<DialogTitle sx={{ color: '#FB7B1E' }}>{"Mechanics"}</DialogTitle>
					<DialogContent>
						<Typography>
							Mechanics
						</Typography>
					</DialogContent>
					<DialogActions>
						<Button onClick={(e: React.MouseEvent<HTMLButtonElement>) => setOpenMechanics(false)}>Close</Button>
					</DialogActions>
				</Dialog>
			</>
		);
	}
	const checkConnection = async () => {
		if ('connection' in navigator) {
		  const connection = navigator.connection as NetworkInformation;
		
		  setInterval(() => {
			const speedMbps = connection.downlink;
			setWifi(speedMbps)
			// console.log(`Estimated speed: ${speedMbps} Mbps`);
		  }, 1000);
		} else {
		//   console.log("Network Information API is not supported in this browser.");
		}
	   }
	useEffect(() => {
		playerInfo()
		checkConnection()
		const checkIfLoaded = () => {
			if (document.readyState === 'complete') {
				socketRounds()
				getIP()
				setIsMounted(true);
			}
		};

		// If the document is already fully loaded, set loading to false
		if (document.readyState === 'complete') {
			socketRounds()
			getIP()
			setIsMounted(true);
		} else {
			// Otherwise, listen for the 'load' event
			window.addEventListener('load', checkIfLoaded);

			// Cleanup the event listener when component unmounts
			return () => {
				window.removeEventListener('load', checkIfLoaded);
			};
		}

		
	}, []);


	return (
		<>
			<Box sx={{
				px: 
					breakpoint === 9 ? 100 :
					breakpoint === 8 ? 75 :
					breakpoint === 7 ? 65 :
					breakpoint === 6 ? 50 :
					breakpoint === 5 ? 20 : 
					breakpoint === 4 ? 15 :
					breakpoint === 3 ? 0 :
					breakpoint === 2 ? 0 :
					breakpoint === 1 ? 0 : 0,
				height: '100dvh'
				}}
				className="desktop_background"
				>
				{
					wifi < 0.9 ?
					<Backdrop
					sx={(theme) => ({ color: '#fff', zIndex: theme.zIndex.drawer + 1, display: 'flex', flexDirection: 'column' })}
					open={wifi < 0.9}
					>
						<Image
								src={"/images/general/wifi.gif"}
								alt="Responsive Image"
								width={50}
								height={60}
								// layout="responsive"
								className='rat_loader'
							/>
						<Typography>
							Connecting...
						</Typography>
					</Backdrop>
				:
					<Backdrop
						sx={(theme) => ({ color: '#fff', zIndex: theme.zIndex.drawer + 1 })}
						open={isLoading}
					>
						<Image
								src={"/images/general/rat_loader.gif"}
								alt="Responsive Image"
								width={50}
								height={60}
								// layout="responsive"
								className='rat_loader'
							/>
					</Backdrop>
				}
				
				
				<Box className="background_image"
					sx={{
						height: '100%',
						minHeight: 'calc(100vh - 60px)'
					}}
				>
					{NavBar()}
					
					<Container sx={{
						display: 'flex',
						flexDirection: 'column',
						alignItems: 'center',
						justifyContent: 'space-evenly',
						height: '100dvh',
						// minHeight: '100vh',
						width: '100%',
						pb: 2,
						pt: 
							breakpoint === 9 ? 10 :
							breakpoint === 8 ? 10 :
							breakpoint === 7 ? 10 :
							breakpoint === 6 ? 10 :
							breakpoint === 5 ? 10 : 
							breakpoint === 4 ? 10 :
							breakpoint === 3 ? 10 :
							breakpoint === 2 ? 10 : 
							breakpoint === 1 ? 10 : 10,
					}}>
						{isMounted && (
							// <Box className="video-container">
								
							// {/* <ReactPlayer
							// 	style={{ paddingTop: '3rem', height: '100%', marginTop: '-5rem' }}
							// 		url='https://www.youtube.com/watch?v=YzECJ--4UiA'
							// 		playing={true}
							// 		width='100%'
							// 		// height='100%'
							// 	/> */}
							// <LatestVideo/>
							// </Box>
							<Box className='board-background'>
								<LatestVideo/>
							</Box>
						)}
						{/* Game Choice Buttons */}
						<Box 
							className='board-betting-background' 
							sx={{ 
								p: 
								breakpoint === 2 ? 0 : 
								breakpoint === 1 ? 0 : 1,
								height: 
									breakpoint === 9 ? 'auto' :
									breakpoint === 8 ? 'auto' :
									breakpoint === 7 ? 'auto' :
									breakpoint === 6 ? 'auto' :
									breakpoint === 5 ? 'auto' : 
									breakpoint === 4 ? 'auto' :
									breakpoint === 3 ? 'auto' :
									breakpoint === 2 ? '10vh' : 
									breakpoint === 1 ? '20vh' : 'auto',
							}}
						>
							<Box sx={{ display: 'flex', height: '100%' }}>
								<Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', width: '100%' }}>
								<Button
									variant='contained'
									sx={{
										display: 'flex',
										flexDirection: 'column',
										fontSize:'clamp(0.7rem, 2.5vw, 0.5rem)',
										color: '#ffffff',
										backgroundColor: '#B42222',
										borderRadius: '.5rem 0rem 0rem .5rem',
										width: '100%',
										boxShadow: `inset 0px 5px 0px rgba(255, 181, 181, 0.596)`,
										p: 0,
										height: '100%',
										'&:hover': {
											backgroundColor: '#BA3030',
											boxShadow: `inset 0px 5px 0px rgba(128, 60, 60, 0.5),
																	inset 0px -5px 10px rgba(0, 0, 0, 0.3)`,
										},
										'&:active': {
											boxShadow: `inset 0px 5px 10px rgba(128, 60, 60, 0.5),
																	inset 0px -5px 10px rgba(0, 0, 0, 0.3)`,
										},
									}}
									onClick={() => handleChoice('Pula')}
								>
									<Typography sx={{ color: 'white', fontSize: 'clamp(0.5rem, 2.5vw, 0.7rem)', fontWeight: '300' }} className='text-indication'>
									Red<br></br>(Pula)
									</Typography>
									
									<Typography sx={{ color: 'white', fontSize: 'clamp(0.5rem, 2.5vw, 0.7rem)', fontWeight: '300' }} className='text-indication'>
									₱{pulaBet}
									</Typography>
								</Button>
								</Box>
								<Box 
									sx={{ 
										display: 'flex', 
										flexDirection: 'column', 
										justifyContent: 'center', 
										alignItems: 'center', 
										width: '100%', 
										height:  '100%',
										mx: 1,
										my:{
											xxl: 2,
											xl: 1,
											lg: 1,
											md: 1,
											sm: 0,
											xs: 0,
											}
										}}
								 >
								<Typography sx={{ color: 'white', fontSize: 'clamp(1.5rem, 2.5vw, 0.5rem)', fontWeight: '700' }} className='text-indication'>
									{roundLabel}
								</Typography>
								{/* <Button
								disabled={disAllButton}
								onClick={()=>{getTotalBet(roundId)}}
								variant='outlined'
								sx={{ color: 'white', borderColor: 'white', fontSize: 'clamp(.5rem, 50vw, .5rem)' }}
								>
									View Odds
								</Button> */}
									<Box sx={{ display: 'flex' }}>
										<Box sx={{ display: 'flex', flexDirection: 'column' }}>
											<Typography sx={{ color: 'white', textAlign: 'center', fontSize: 'clamp(0.5rem, 2.5vw, 0.7rem)', fontWeight: '300' }} className='text-indication'>
												{pulaTotalBet}
											</Typography>
											<Typography sx={{ color: 'white', textAlign: 'center', fontSize: 'clamp(0.5rem, 2.5vw, 0.7rem)', fontWeight: '300' }} className='text-indication'>
												{putiPayout.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
											</Typography>
										</Box>
										<Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', mx: 1 }}>
											<Typography sx={{ color: 'white', fontSize: 'clamp(0.5rem, 2.5vw, 0.7rem)', fontWeight: '300', textAlign: 'center' }} className='text-indication'>
												Total
											</Typography>
											<Typography sx={{ color: 'white', fontSize: 'clamp(0.5rem, 2.5vw, 0.7rem)', fontWeight: '300' }} className='text-indication'>
												Payout
											</Typography>
										</Box>
										<Box sx={{ display: 'flex', flexDirection: 'column' }}>
											<Typography sx={{ color: 'white', textAlign: 'center', fontSize: 'clamp(0.5rem, 2.5vw, 0.7rem)', fontWeight: '300' }} className='text-indication'>
												{putiTotalBet}
											</Typography>
											<Typography sx={{ color: 'white', textAlign: 'center', fontSize: 'clamp(0.5rem, 2.5vw, 0.7rem)', fontWeight: '300' }} className='text-indication'>
												{putiPayout.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
											</Typography>
										</Box>
									</Box>
								</Box>
								<Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', width: '100%' }}>
								<Button
									variant='contained'
									sx={{
										display: 'flex',
										flexDirection: 'column',
										fontSize:'clamp(0.7rem, 2.5vw, 0.5rem)',
										color: '#000000',
										borderRadius: '0rem .5rem .5rem 0rem',
										width: '100%',
										height: '100%',
										textShadow: `-1px -1px 0 white,
																	1px -1px 0 white,
																	-1px 1px 0 white,
																	1px 1px 0 white`,
										backgroundColor: '#ffffffc2',
										boxShadow: `inset 0px 5px 0px rgba(252, 250, 250, 0.952)`,
										transition: 'transform .2s ease-in-out, box-shadow .2s ease-in-out, background-color .2s ease-in-out',
										'&:hover': {
											backgroundColor: '#ffffffc2',
											boxShadow: `inset 0px 5px 10px rgba(128, 60, 60, 0.5),
																	inset 0px -5px 10px rgba(0, 0, 0, 0.3)`,
										},
										'&:active': {
											boxShadow: `inset 0px 5px 10px rgba(128, 60, 60, 0.5),
																	inset 0px -5px 10px rgba(0, 0, 0, 0.3),
																	0px 0px 0px rgba(10, 41, 20, 0.7)`,
										},
									}}
									onClick={() => handleChoice('Puti')}
								>
									<Typography sx={{ color: 'white', fontSize: 'clamp(0.5rem, 2.5vw, 0.7rem)', fontWeight: '300' }} className='text-indication'>
									White<br></br>(Puti)
									</Typography>
									
									<Typography sx={{ color: 'white', fontSize: 'clamp(0.5rem, 2.5vw, 0.7rem)', fontWeight: '300' }} className='text-indication'>
									₱{putiBet}
									</Typography>
								</Button>
								</Box>
							</Box>
							{/* </Badge> */}
						</Box>
						{/* Bet Amounts */}
						<Box className='board-background'>
							<Box 
								className="in-board-background" 
								sx={{ 
									flexGrow: 1, 
									py: 
									breakpoint === 9 ? 3 :
									breakpoint === 8 ? 2 :
									breakpoint === 7 ? 0 :
									breakpoint === 6 ? 2 :
									breakpoint === 5 ? 2 : 
									breakpoint === 4 ? 0 :
									breakpoint === 3 ? 0 :
									breakpoint === 2 ? 2 : 
									breakpoint === 1 ? 2 : 0
								 }}>
								<Box sx={{ display: 'flex', width: '100%', justifyContent: 'space-around', my: .5 }}>
									{[10, 20, 50, 100].map(amount => (
										<Button
											disabled={disAllButton}
											key={amount}
											sx={{
												width: '20%',
												p: 0,
												boxShadow: 'none',
											'&:hover': {
												backgroundColor: 'transparent',
												boxShadow: 'none',
											},  }}
											onClick={() => handleBetAmount(amount)}
										>
											<Image
												src={`/images/game_karerat/cheese/buttons/C-${amount}.png`}
												alt="Responsive Image"
												width={50}
												height={35}
												className={betAmount === amount ? 'cheese-button-active' : 'cheese-button'}
												style={{
													padding: 0,
													height: '100%',
													maxHeight:
														breakpoint === 9 ? '4rem' :
														breakpoint === 8 ? '5rem' :
														breakpoint === 7 ? '4rem' :
														breakpoint === 6 ? '4rem' :
														breakpoint === 5 ? '4rem' : 
														breakpoint === 4 ? '3rem' :
														breakpoint === 3 ? '4rem' :
														breakpoint === 2 ? '4rem' : 
														breakpoint === 1 ? '4rem' : '4rem',
													width: '100%',
													objectFit: 'contain',
												}}
												sizes="(max-width: 768px) 100vw, 100%"
											/>
										</Button>
									))}
								</Box>
								<Box sx={{ display: 'flex', width: '100%', justifyContent: 'space-around', my: .5  }}>
									{[200, 500, 1000, 10000].map(amount => (
										<Button
										disabled={disAllButton}
											key={amount}
											sx={{
												bgcolor: 'transparent',
												width: '20%',
												height: '50%',
												p: 0,
												boxShadow: 'none',
											'&:hover': {
												backgroundColor: 'transparent',
												boxShadow: 'none',
											},  }}
											onClick={() => handleBetAmount(amount)}
										>
											<Image
												src={`/images/game_karerat/cheese/buttons/C-${amount}.png`}
												alt="Responsive Image"
												width={50}
												height={35}
												className={betAmount === amount ? 'cheese-button-active' : 'cheese-button'}
												style={{
													padding: 0,
													height: '100%',
													maxHeight: 
													breakpoint === 9 ? '4rem' :
													breakpoint === 8 ? '5rem' :
													breakpoint === 7 ? '4rem' :
													breakpoint === 6 ? '4rem' :
													breakpoint === 5 ? '4rem' : 
													breakpoint === 4 ? '3rem' :
													breakpoint === 3 ? '4rem' :
													breakpoint === 2 ? '4rem' : 
													breakpoint === 1 ? '4rem' : '4rem',
													width: '100%',
													objectFit: 'contain',
												}}
												sizes="(max-width: 768px) 100vw, 100%"
											/>
											{/* <Typography sx={{ color: 'black', position: 'absolute' }}>
												₱{amount}
											</Typography> */}
										</Button>
									))}
								</Box>
							</Box>
						</Box>
						<Box className='cheese-background'>
							{/* <Image
								src="/images/general/logo.gif"
								alt="Responsive Image"
								width={20}
								height={20}
								className='navbar_logo'
							/> */}
							{/* Re Bet */}
							<Button
								sx={{
									whiteSpace: 'nowrap',
									padding: '.5rem',
									background: 'linear-gradient(to bottom, #b0b0b0, #808080)',
									height: 'calc(10vh - 60px)',
									width: '50%',
									color: '#ffffff',
									fontSize: 'clamp(0.5rem, 2.5vw, 0.7rem)',
									fontWeight: '900',
									textShadow: `-1px -1px 0 #000,
												1px -1px 0 #000,
												-1px 1px 0 #000,
												1px 1px 0 #000`,
									borderRadius: '2rem',
									boxShadow: `inset 0px 2px 0px rgba(250, 250, 250, 0.308),
											0px 4px 0px #6e6e6e`,
									position: 'relative',
									transition: 'transform .2s ease-in-out, filter .2s ease-in-out, background-color .2s ease-in-out',
									'&::before': {
									content: '""',
									position: 'absolute',
									top: 0,
									left: 0,
									right: 0,
									height: '50%',
									background: 'rgba(255, 255, 255, 0.3)', // Light gloss effect
									borderRadius: '2rem 2rem 0 0',
									},
									'&:hover': {
									transform: 'translateY(2px)',
									boxShadow: `inset 0px 2px 0px rgba(250, 250, 250, 0.562),
												0px 2px 0px #6e6e6e`, // Lighter shadow on hover
									},
									'&:active': {
									transform: 'translateY(8px)',
									filter: 'drop-shadow(0 0px #4c4c4c)',
									},
									marginRight: '1rem',
								}}
								onClick={ReBet}
							>
								Repeat
							</Button>
							{/* Confirm Bet */}
							<Button
								sx={{
									display: 'flex',
									justifyContent: 'space-between',
									whiteSpace: 'nowrap',
									background: 'linear-gradient(to bottom, #4CAF50, #388E3C)',
									height: 'calc(13vh - 60px)',
									width: '100%',
									color: '#ffffff',
									fontSize: 'clamp(0.5rem, 2.5vw, 0.7rem)',
									fontWeight: '900',
									textShadow: `-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000`,
									borderRadius: '2rem',
									boxShadow: `inset 0px 2px 0px rgba(250, 250, 250, 0.308), 0px 4px 0px #2c6e3d`,
									position: 'relative',
									transition: 'transform .2s ease-in-out, filter .2s ease-in-out, background-color .2s ease-in-out',
									'&::before': {
										content: '""',
										position: 'absolute',
										top: 0,
										left: 0,
										right: 0,
										height: '50%',
										background: 'rgba(255, 255, 255, 0.3)',
										borderRadius: '2rem 2rem 0 0',
									},
									'&:hover': {
										transform: 'translateY(2px)',
										boxShadow: `inset 0px 2px 0px rgba(250, 250, 250, 0.562), 0px 2px 0px #2c6e3d`,
									},
									'&:active': {
										transform: 'translateY(8px)',
										filter: 'drop-shadow(0 0px #4c4c4c)',
									},
									marginRight: '1rem',
								}}
								onClick={handleConfirm}
							>
								<Typography
									sx={{
										background: 'yellow',
										borderRadius: '50%',
										mr: 1,
										display: 'flex',
										alignItems: 'center',
										justifyContent: 'center',
										width: 'calc(12vh - 60px)',
										height: 'calc(12vh - 60px)',
										fontSize: 'clamp(0.5rem, 2.5vw, 0.6rem)',
										minWidth: 'calc(12vh - 60px)',
										minHeight: 'calc(12vh - 60px)',
										textAlign: 'center',
									}}
								>
									: {timerOut_Open.split(':')[0]}
								</Typography>
								<Typography sx={{ fontSize: 'clamp(0.5rem, 2.5vw, 1rem)' }}> Bet </Typography>
								<Typography> </Typography>
							</Button>

							{/* Clear Bet */}
							<Button
								sx={{
									whiteSpace: 'nowrap',
									padding: '.5rem',
									background: 'linear-gradient(to bottom, #b0b0b0, #808080)',
									height: 'calc(10vh - 60px)',
									width: '50%',
									color: '#ffffff',
									fontSize: 'clamp(0.5rem, 2.5vw, 0.7rem)',
									fontWeight: '900',
									textShadow: `-1px -1px 0 #000,
												1px -1px 0 #000,
												-1px 1px 0 #000,
												1px 1px 0 #000`,
									borderRadius: '2rem',
									boxShadow: `inset 0px 2px 0px rgba(250, 250, 250, 0.308),
											0px 4px 0px #6e6e6e`,
									position: 'relative',
									transition: 'transform .2s ease-in-out, filter .2s ease-in-out, background-color .2s ease-in-out',
									'&::before': {
									content: '""',
									position: 'absolute',
									top: 0,
									left: 0,
									right: 0,
									height: '50%',
									background: 'rgba(255, 255, 255, 0.3)', // Light gloss effect
									borderRadius: '2rem 2rem 0 0',
									},
									'&:hover': {
									transform: 'translateY(2px)',
									boxShadow: `inset 0px 2px 0px rgba(250, 250, 250, 0.562),
												0px 2px 0px #6e6e6e`, // Lighter shadow on hover
									},
									'&:active': {
									transform: 'translateY(8px)',
									filter: 'drop-shadow(0 0px #4c4c4c)',
									},
									marginRight: '1rem',
								}}
								onClick={clearBet}
							>
								Clear
							</Button>

						</Box>
						{/* Display selected choice and bet amount */}
						{/* {(selected && betAmount > 0) && (
							<Typography variant="body1" sx={{ color: 'white' }} mt={2}>
								You have chosen: {selected} with a bet of ₱{betAmount}
							</Typography>
						)} */}
						{/* </Box> */}
					</Container>
				</Box>
			</Box>

		</>
	);
};

export default Game;
