# Journal no iPhone com o xtool (Windows)

O app do iPad foi colocado dentro de um app iOS. As telas ficam em `Sources/Journal/Web`; o restante é a parte em Swift.

Precisa de: Windows 11, iPhone com iOS 17 ou mais novo, cabo USB e uma conta Apple (a gratuita serve). Reserve bastante espaço em disco, porque o Xcode é grande.

Em cada bloco está escrito onde rodar: **PowerShell** (Windows) ou **Ubuntu** (WSL).

## 1. Baixar o Xcode

No navegador, entre em <https://developer.apple.com/download/all/?q=Xcode> com sua conta Apple e baixe o **Xcode 27.1** (arquivo `.xip`). Não precisa abrir o arquivo.

## 2. Instalar o WSL e o usbipd

**PowerShell como administrador:**

```powershell
wsl --install -d Ubuntu-24.04
winget install --interactive --exact dorssel.usbipd-win
```

Reinicie o computador, abra o Ubuntu no menu Iniciar e crie seu usuário e senha.

## 3. Instalar o Swift, o usbmuxd e o xtool

**Ubuntu:**

```bash
sudo apt-get update
sudo apt-get install -y curl unzip usbmuxd usbutils libimobiledevice-utils

curl -O https://download.swift.org/swiftly/linux/swiftly-$(uname -m).tar.gz
tar zxf swiftly-$(uname -m).tar.gz
./swiftly init --quiet-shell-followup
. "${SWIFTLY_HOME_DIR:-$HOME/.local/share/swiftly}/env.sh"
hash -r
swift --version
```

Precisa aparecer Swift **6.4**. Se o swiftly mostrar um comando `apt-get` com pacotes que faltam, rode esse comando também.

```bash
curl -fL "https://github.com/xtool-org/xtool/releases/latest/download/xtool-$(uname -m).AppImage" -o xtool
chmod +x xtool
sudo mv xtool /usr/local/bin/
xtool --help
```

Se o último comando reclamar de FUSE, rode `sudo apt-get install -y libfuse2t64` e tente de novo.

## 4. Configurar o xtool

**Ubuntu:**

```bash
xtool setup
```

- Conta gratuita: escolha `1` (Password). Esse modo usa interfaces privadas da Apple, e o próprio xtool sugere uma conta Apple separada, criada só para isso.
- Quando pedir o Xcode, informe o caminho, por exemplo `/mnt/c/Users/SEU_USUARIO/Downloads/Xcode_27.1.xip`.

Para conferir, `swift sdk list` deve mostrar `darwin`.

## 5. Copiar o projeto para o Ubuntu

**Ubuntu** (ajuste o usuário e o nome do arquivo):

```bash
cd ~
unzip /mnt/c/Users/SEU_USUARIO/Downloads/Journal-xtool.zip
```

## 6. Ligar o iPhone ao Ubuntu

Conecte o cabo, desbloqueie o iPhone e toque em **Confiar**. Deixe a janela do Ubuntu aberta.

**PowerShell como administrador:**

```powershell
usbipd list
usbipd bind --busid 4-4
usbipd attach --wsl --busid 4-4
```

Troque `4-4` pelo BUSID que aparece na linha do iPhone (Apple Mobile Device). O `attach` precisa ser repetido sempre que o cabo for desconectado.

**Ubuntu:** `ideviceinfo` deve mostrar os dados do iPhone.

## 7. Instalar o app

**Ubuntu:**

```bash
cd ~/Journal
xtool dev
```

A primeira vez demora alguns minutos. Durante o processo, o iPhone pode pedir:

1. **Confiar neste computador:** confirme e rode `xtool dev` de novo.
2. **Modo Desenvolvedor:** Ajustes > Privacidade e Segurança > Modo Desenvolvedor. O iPhone reinicia; rode `xtool dev` de novo.
3. **Desenvolvedor não confiável**, ao abrir o app: Ajustes > Geral > VPN e Gerenciamento de Dispositivo > seu e-mail > Confiar.

## Depois de instalado

- **Trazer os registros do iPad:** no app antigo, Ajustes > Baixar cópia. Envie o arquivo para o iPhone e, no app novo, use Ajustes > Restaurar cópia.
- **Conta gratuita vence em 7 dias:** o app para de abrir. Refaça os passos 6 e 7, com a mesma conta, sem apagar o app.
- **Não apague o app sem baixar uma cópia:** os registros ficam só dentro dele.
- **Lembretes** só aparecem com o app aberto, como na versão do iPad.

## Problemas

- **`AFCClient.Error.muxError`:** siga <https://github.com/xtool-org/xtool/issues/19#issuecomment-2898986718>, que usa a conexão do iTunes no Windows.
- **Erro de compilação:** copie a mensagem inteira e me envie.
