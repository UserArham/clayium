
$("back").onclick = () => moveHistory(-1);
$("forward").onclick = () => moveHistory(1);
$("reload").onclick = reloadPage;
$("home").onclick = goHome;

$("address-form").addEventListener("submit", event => {
    event.preventDefault();

    navigate($("address").value);
    $("address").blur();
});
