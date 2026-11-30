function openTab(evt, tabName) {
    const tabcontent = document.getElementsByClassName("tabcontent");
    for (let i=0;i<tabcontent.length;i++){
        tabcontent[i].style.display = "none";
    }
    
    const tablinks = document.getElementsByClassName("tablinks");
    for (let i = 0; i<tablinks.length;i++) {
        tablinks[i].classList.remove("active");
    }

    document.getElementById(tabName).style.display = "block";
    evt.currentTarget.classList.add("active");
}

function check_text() {
    var tocheck = document.getElementById("text1")
    const words = tocheck.value.trim();
    let count = 0;
    if (words != ""){
        count = words.split(/\s+/).length;
    }
    document.getElementById("c_result").textContent="Word Count: "+count;
}

document.querySelectorAll(".tablinks").forEach(
    function (btn) {
        btn.addEventListener("click",
        function(evt){
            openTab(evt, btn.dataset.tab);
        });
    }
);

document.getElementById("c_button").addEventListener("click", check_text);
document.getElementById("defaultOpen").click();

