(function () {
    const ufs = "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" ");
    const councils = Object.freeze({
        crm: { label: "CRM — Medicina", maxDigits: 7, help: "CRM: de 1 a 7 dígitos, diferente de zero. Informe a UF do registro, que pode ser diferente do seu endereço. O cadastro não exige consulta prévia. Depois, solicite a conferência gratuita na sua área. Para inscrições com prefixo de apresentação (52, EME/EMFE), informe só o número de consulta indicado pelo CFM." },
        crp: { label: "CRP — Psicologia", maxDigits: 8, help: "CRP: informe apenas os números do registro, com até 8 dígitos." },
        crefono: { label: "CREFONO — Fonoaudiologia", maxDigits: 8, help: "CREFONO: informe apenas os números do registro, com até 8 dígitos." },
        crefito: { label: "CREFITO — Fisioterapia e Terapia Ocupacional", maxDigits: 8, help: "CREFITO: informe apenas os números do registro, com até 8 dígitos." },
        crn: { label: "CRN — Nutrição", maxDigits: 8, help: "CRN: informe apenas os números do registro, com até 8 dígitos." }
    });

    function bind(input, nameInput) {
        const prefix = input.id;
        const controls = document.createElement("div");
        controls.className = "registro-controles";
        controls.innerHTML = `
            <label for="${prefix}Conselho">Conselho profissional</label>
            <select id="${prefix}Conselho" required><option value="">Selecione o conselho profissional</option>${Object.entries(councils).map(([value, council]) => `<option value="${value}">${council.label}</option>`).join("")}</select>
            <div class="registro-crm" hidden>
                <label for="${prefix}Uf">UF do CRM</label>
                <select id="${prefix}Uf"><option value="">Selecione a UF do registro</option>${ufs.map(uf => `<option>${uf}</option>`).join("")}</select>
                <label class="registro-provisorio"><input type="checkbox" id="${prefix}Provisorio"> Inscrição provisória (P)</label>
            </div>`;
        input.before(controls);
        const council = controls.querySelector(`#${prefix}Conselho`);
        const uf = controls.querySelector(`#${prefix}Uf`);
        const provisional = controls.querySelector(`#${prefix}Provisorio`);
        const crmControls = controls.querySelector(".registro-crm");
        const help = document.createElement("p");
        help.id = `${prefix}Ajuda`;
        help.className = "registro-ajuda";
        input.setAttribute("aria-describedby", help.id);
        const status = document.createElement("p");
        status.className = "registro-status";
        status.setAttribute("role", "status");
        status.setAttribute("aria-live", "polite");
        const official = document.createElement("a");
        official.href = "https://portal.cfm.org.br/busca-medicos/";
        official.target = "_blank";
        official.rel = "noopener noreferrer";
        official.textContent = "Abrir consulta oficial do CFM (nova aba)";
        official.className = "registro-fonte";
        input.after(help, status, official);

        function aplicarMascaraConselho(maxDigits) {
            const valor = input.value;
            const cursor = input.selectionStart ?? valor.length;
            const digitosAntes = valor.slice(0, cursor).replace(/\D/g, "").length;
            const valorFormatado = valor.replace(/\D/g, "").slice(0, maxDigits);

            if (valor !== valorFormatado) {
                input.value = valorFormatado;
                const novaPosicao = Math.min(digitosAntes, valorFormatado.length);
                input.setSelectionRange(novaPosicao, novaPosicao);
            }
        }

        function update() {
            const crm = council.value === "crm";
            const selectedCouncil = councils[council.value];
            crmControls.hidden = official.hidden = !crm;
            uf.required = crm;
            uf.disabled = provisional.disabled = !crm;
            input.maxLength = 80;
            if (selectedCouncil) {
                aplicarMascaraConselho(selectedCouncil.maxDigits);
            }
            input.inputMode = selectedCouncil ? "numeric" : "text";
            input.placeholder = selectedCouncil ? `Número do ${selectedCouncil.label.split(" — ")[0]}, sem sigla` : "Selecione o conselho profissional";
            help.textContent = selectedCouncil ? selectedCouncil.help : "Selecione o conselho profissional para informar o número de registro.";
            status.textContent = "";
            validate();
        }

        function validate() {
            const selectedCouncil = councils[council.value];
            input.setCustomValidity(selectedCouncil && (!new RegExp(`^\\d{1,${selectedCouncil.maxDigits}}$`).test(input.value) || /^0+$/.test(input.value))
                ? `Informe um ${selectedCouncil.label.split(" — ")[0]} de 1 a ${selectedCouncil.maxDigits} dígitos, diferente de zero. Não inclua sigla, UF ou sufixo neste campo.` : "");
            return input.checkValidity() && uf.checkValidity();
        }

        function value() {
            return council.value === "crm"
                ? `CRM-${uf.value} ${input.value.trim()}${provisional.checked ? "-P" : ""}`
                : councils[council.value] ? `${council.value.toUpperCase()} ${input.value.trim()}` : "";
        }

        function setValue(saved) {
            const text = String(saved || "");
            const crmMatch = text.match(/^CRM[-/ ]([A-Z]{2})\s+(\d{1,7})(-?P)?$/i);
            const councilMatch = text.match(/^(CRM|CRP|CREFONO|CREFITO|CRN)\b[\s-]*(.*)$/i);
            const selectedCouncil = crmMatch ? "crm" : councilMatch?.[1].toLowerCase() || "";
            council.value = councils[selectedCouncil] ? selectedCouncil : "";
            input.value = crmMatch ? crmMatch[2] : councilMatch?.[2] || text;
            uf.value = crmMatch ? crmMatch[1].toUpperCase() : "";
            provisional.checked = Boolean(crmMatch?.[3]);
            update();
        }

        council.addEventListener("change", update);
        [input, uf, provisional, nameInput].forEach(field => field.addEventListener("input", () => {
            const selectedCouncil = councils[council.value];
            if (field === input && selectedCouncil) {
                aplicarMascaraConselho(selectedCouncil.maxDigits);
            }
            status.textContent = "";
            validate();
        }));
        input.form.addEventListener("reset", () => setTimeout(() => setValue(""), 0));
        update();
        return Object.freeze({ value, setValue, validate });
    }
    window.EspectroCareRegistro = Object.freeze({ bind });
})();
