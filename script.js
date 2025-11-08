document.addEventListener("DOMContentLoaded",function(){

    const searchButton=document.getElementById("search");
    const usernameInput=document.getElementById("userId");
    const statsContainer=document.querySelector(".metrics-container");
    const easyProgressCir=document.querySelector(".easy-progress");
    const mediumProgressCir=document.querySelector(".medium-progress");
    const hardProgressCir=document.querySelector(".hard-progress");
    const easyLabel=document.getElementById("easy-span");
    const mediumLabel=document.getElementById("medium-span");
    const hardLabel=document.getElementById("hard-span");
    const cardStats=document.querySelector(".stats-card");


    function validateUsername(username){
        if(username.trim()===""){
        alert("Username shouldnot be empty");
        return false;
        }

        const regex= /^[a-zA-Z0-9_-]{3,15}$/; // '/' is required before and afer regex
        const isMatching=regex.test(username);
        if(!isMatching) 
            alert("Invalid username");
        return isMatching;
    }

    async function fetchUserDetails(username){
    
    try{
     
    // searchButton.textContent="Searching....";
    // searchButton.disabled=true;
    const proxyurl='https://corsproxy.io/';
    const targeturl= 'https://leetcode.com/graphql/';
    
    const myHeader=new Headers();
    myHeader.append("content-type","application/json");

    const graphql=JSON.stringify({
        query: "\n    query userSessionProgress($username: String!) {\n  allQuestionsCount {\n    difficulty\n    count\n  }\n  matchedUser(username: $username) {\n    submitStats {\n      acSubmissionNum {\n        difficulty\n        count\n        submissions\n      }\n      totalSubmissionNum {\n        difficulty\n        count\n        submissions\n      }\n    }\n  }\n}\n    ",
        // pass the actual username variable (not a literal string)
        variables: { username: username }

    })

    const requestOptions={
        method: "POST",
        headers:myHeader,
        body:graphql,
        redirect:"follow"
    };
    
     const response=await fetch(proxyurl+targeturl,requestOptions);

     if(!response.ok){
        throw new Error("Unable to fetch user-details");
     }

     const parsedata=await response.json();
     console.log("Logging data:",parsedata);
     displayUserdata(parsedata);

    }
    
    catch(error){
    statsContainer.innerHTML='<p>No data found</p>'
    console.log(error);
    }

    finally{
        console.log("Data fetched sucessfully");
    }
    }

    function updateProgress(solved,total,label,circle){
     const progress_val= (solved/total)*100;
    
     // set CSS variable and text using actual values
    circle.style.setProperty("--progress-degree", progress_val + "%");
    label.textContent = solved + "/" + total;
    }

    function displayUserdata(parsedata){

     const totalQ =parsedata.data.allQuestionsCount[0].count;
     const totalEasyQ =parsedata.data.allQuestionsCount[1].count;
     const totalMediumQ =parsedata.data.allQuestionsCount[2].count;
     const totalHardQ =parsedata.data.allQuestionsCount[3].count;

    //  const solvedTotalQ=parsedata.data.matchedUser.submitStats.acSubmissionNum[0].count;
     const solvedEasyQ=parsedata.data.matchedUser.submitStats.acSubmissionNum[1].count;
     const solvedMedQ=parsedata.data.matchedUser.submitStats.acSubmissionNum[2].count;
     const solvedHardQ=parsedata.data.matchedUser.submitStats.acSubmissionNum[3].count;

    //  const overallsubmission=parsedata.data.matchedUser.submitStats.totalSubmissionNum[0].submissions;
    //  const easysubmission=parsedata.data.matchedUser.submitStats.totalSubmissionNum[1].submissions;
    //  const mediumsubmission=parsedata.data.matchedUser.submitStats.totalSubmissionNum[2].submissions;
    //  const hardsubmission=parsedata.data.matchedUser.submitStats.totalSubmissionNum[3].submissions;
     
    updateProgress(solvedEasyQ,totalEasyQ,easyLabel,easyProgressCir);// easyProgressCir
    updateProgress(solvedMedQ,totalMediumQ,mediumLabel,mediumProgressCir);
    updateProgress(solvedHardQ,totalHardQ,hardLabel,hardProgressCir);

         const cardsData=[
        {label: "Overall submissions", value:parsedata.data.matchedUser.submitStats.totalSubmissionNum[0].submissions},
        {label: "Overall Easy submissions", value:parsedata.data.matchedUser.submitStats.totalSubmissionNum[1].submissions},
        {label: "Overall Medium submissions", value:parsedata.data.matchedUser.submitStats.totalSubmissionNum[2].submissions},
        {label: "Overall Hard submissions", value:parsedata.data.matchedUser.submitStats.totalSubmissionNum[3].submissions},
     ];
      
     console.log("Card-data",cardsData);

     cardStats.innerHTML= cardsData.map(
        data=>{
            return `
            <div class="dynamic-card">
             ${data.label}:${data.value}
             </div>
            `
        }
     ).join(" ");
    }

    searchButton.addEventListener('click',function(){
        const username=usernameInput.value;
        
        if(validateUsername(username)){
        fetchUserDetails(username);
        console.log("print",username);
        }
    })
})