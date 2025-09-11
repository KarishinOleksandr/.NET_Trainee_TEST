$(() => {
    $('#UsersTable').DataTable({
        paging: true,
        searching: true,
        ordering: true,
        order: [[0, 'asc']],
    });
});


document.addEventListener("DOMContentLoaded", function () {

    function validateField(input, type) {
        let value = input.value.trim();
        let error = "";

        switch (type) {
            case "text":
                if (!value) error = "Field is required";
                break
            case "date":
                if (!value) error = "Date is required";
                break
            case "phone":
                const phoneCheck = /^\+?[0-9]{10,15}$/
                if (!value) { error = "Phone number is required"; }
                else if (!phoneCheck.test(value)) { error = "Invalid phone number"; }
                break
            case "number":
                if (!value) { error = "Salary is required"; }
                else if (isNaN(value) || parseFloat(value) < 0) { error = "Must be a positive number"; }
                break

        }

        let errorSpan = input.parentElement.querySelector(".error-message");
        if (!errorSpan) {
            errorSpan = document.createElement("span");
            errorSpan.className = "error-message";
            errorSpan.style.color = "red";
            errorSpan.style.fontSize = "12px";
            input.parentElement.appendChild(errorSpan);
        }
        errorSpan.textContent = error;

        if (error) {
            input.style.borderColor = "red";
            return false;
        } else {
            input.style.borderColor = "green";
            return true;
        }
    }

    function attachValidation(input, type) {
        input.addEventListener("input", () => validateField(input, type));
    }    

    document.querySelectorAll(".btn-editbtn").forEach(btn => {
        btn.addEventListener("click", function () {
            const row = btn.closest("tr");
            const id = row.dataset.id;

            if (btn.textContent === "Edit") {
                row.querySelectorAll("td").forEach(td => {
                    if (!td.classList.contains("actions")) {
                        const text = td.textContent.trim();
                        switch (true) {
                            case td.classList.contains("dob"):
                                let formatted = text;
                                if (text.includes(".")) {
                                    const [day, month, year] = text.split(".");
                                    formatted = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
                                }
                                if (text.includes("/")) {
                                    const [month, day, year] = text.split("/");
                                    formatted = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
                                }
                                td.innerHTML = `<input type="date" value="${formatted}" />`;
                                attachValidation(td.querySelector("input"), "date");
                                break;

                            case td.classList.contains("married"):
                                const isChecked = text.toLowerCase() === "true";
                                td.innerHTML = `<input type="checkbox" ${isChecked ? "checked" : ""} />`;
                                break;

                            case td.classList.contains("salary"):
                                td.innerHTML = `<input type="number" step="0.01" value="${text.replace(",", ".")}" />`;
                                attachValidation(td.querySelector("input"), "number");
                                break;

                            case td.classList.contains("name"):
                                td.innerHTML = `<input type="text" value="${text}">`
                                attachValidation(td.querySelector("input"), "text");
                                break;

                            case td.classList.contains("phone"):
                                td.innerHTML = `<input type="text" value="${text}" />`;
                                attachValidation(td.querySelector("input"), "phone");
                                break;

                            default:
                                td.innerHTML = `<input type="text" value="${text}" />`;
                                attachValidation(td.querySelector("input"), "text");
                                break;
                        }
                    }
                });
                btn.textContent = "Save"
            } else {
                const inputs = row.querySelectorAll("input");
                let valid = true;

                inputs.forEach(input => {
                    let type = "text";
                    if (input.type === "date") type = "date";
                    else if (input.type === "number") type = "number";
                    else if (row.querySelector(".phone input") === input) type = "phone";

                    if (!validateField(input, type)) valid = false;
                });

                if (!valid) {
                    alert("Please write correct data");
                    return
                }

                const updatedUser = {
                    Id: id,
                    Name: row.querySelector(".name input").value,
                    DateOfBirth: row.querySelector(".dob input").value,
                    Married: row.querySelector(".married input").checked,
                    Phone: row.querySelector(".phone input").value,
                    Salary: parseFloat(row.querySelector(".salary input").value)
                };

                fetch("/Home/Update", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(updatedUser)
                })
                .then(res => {
                    if (res.ok) {
                        row.querySelector(".name").textContent = updatedUser.Name;
                        row.querySelector(".dob").textContent = updatedUser.DateOfBirth;
                        row.querySelector(".married").textContent = updatedUser.Married;
                        row.querySelector(".phone").textContent = updatedUser.Phone;
                        row.querySelector(".salary").textContent = updatedUser.Salary;
                        btn.textContent = "Edit";
                    } else {
                        return res.text().then(text => {
                            alert("Error: " + text);
                        });
                    }
                })
                .catch(err => alert("Fetch failed: " + err.message));
            }
        });
    });

    document.querySelectorAll(".btn-deletebtn").forEach(btn => {
        btn.addEventListener("click", function () {
            const row = btn.closest("tr");
            const id = row.dataset.id;

            if (confirm("Are you sure you want to delete this contact?")) {
                fetch(`/Home/Delete/${id}`, {
                    method: "GET"
                })
                .then(res => {
                    if (res.ok) {
                        row.remove();
                    } else {
                        alert("Error deleting")
                    }
                });
            }
        });
    });
});
