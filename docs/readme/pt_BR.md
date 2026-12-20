# Layout-aware App Search

<img src="../assets/logo.svg" alt="" width="96" height="96">

[English / All languages](../../README.md) · Português (Brasil)

Encontre aplicativos na visão geral do GNOME sem trocar o layout do teclado, mesmo com pequenos erros de digitação.

**GNOME Shell 51** · [GitHub Releases](https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest)

## Recursos

No teclado brasileiro ABNT2, um erro como `calculdora` pode encontrar um aplicativo chamado «Calculadora». As letras comuns de QWERTY coincidem com as do teclado americano; nem sempre há algo a converter. Os resultados nativos do GNOME têm prioridade. A conversão de layout e a correção de erros podem ser desativadas separadamente. As preferências seguem o idioma do sistema. Sem bibliotecas JavaScript externas em execução ou serviços em segundo plano.

## Compatibilidade

Apenas GNOME Shell 51; v0.2.1 testada no Bluefin. Até três conversões de layouts XKB padrão e inglês dos EUA, uma alteração por palavra; sem transliteração, layouts personalizados ou composição de métodos de entrada.

## Instalação

### Recomendado: Extstream

Instale primeiro o [Extstream](https://github.com/Vyachean/extstream) 1.1.0 ou mais recente. Não use sudo. Desative o Transcode App Search original e o GNOME Fuzzy App Search, se instalados, e entre novamente na sessão.

```bash
extstream install https://github.com/Vyachean/gnome-extension-transcode-searchapp
```

Após instalar, entre novamente na sessão e ative a extensão. O Extstream não ativa extensões automaticamente. Consulte sua documentação para atualizar e adotar uma instalação existente. Não use os dois atualizadores simultaneamente.

```bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
extstream update transcode-appsearch@vyachean.github.io
```

### Alternativa: script independente

Execute como usuário da sessão, sem sudo. São necessários Bash, jq, flock, unzip, GNU coreutils, curl, ferramentas de esquemas GLib e extensões GNOME. Desative o Transcode App Search original e o GNOME Fuzzy App Search, se instalados, e entre novamente na sessão: alteram a mesma pesquisa.

1. Baixe o script da versão estável:

```bash
curl -q -fLsS --proto '=https' --proto-redir '=https' --max-time 60 -o "$HOME/transcode-appsearch-update.sh.download" https://github.com/Vyachean/gnome-extension-transcode-searchapp/releases/latest/download/transcode-appsearch-update.sh && mv -- "$HOME/transcode-appsearch-update.sh.download" "$HOME/transcode-appsearch-update.sh"
```

2. Revise o script antes de instalar: ([Source](../../transcode-appsearch-update.sh))

```bash
bash "$HOME/transcode-appsearch-update.sh" install
```

3. Encerre e inicie novamente a sessão e ative a extensão:

```bash
gnome-extensions enable transcode-appsearch@vyachean.github.io
```

## Preferências

```bash
gnome-extensions prefs transcode-appsearch@vyachean.github.io
```

As duas funções estão ativadas por padrão; as alterações são imediatas. A verificação de atualizações consulta o GitHub apenas quando solicitada e não instala nada.

## Atualização e remoção com o script independente

Ao migrar da v0.1.0, baixe primeiro o novo script com o comando acima. Execute somente a ação desejada.

- Verificar: `bash "$HOME/transcode-appsearch-update.sh" check`
- Atualizar: `bash "$HOME/transcode-appsearch-update.sh" update`
- Voltar à versão anterior: `bash "$HOME/transcode-appsearch-update.sh" rollback`
- Desinstalar: `bash "$HOME/transcode-appsearch-update.sh" uninstall`

Entre novamente na sessão após atualizar ou reverter. O estado de ativação e uma cópia anterior são preservados. Por padrão, são selecionadas versões estáveis. SHA-256 verifica a integridade, não a autenticidade independente.

## Mais informações

[Instalação e recuperação (English)](../installation.md) · [Desenvolvimento (English)](../development.md) · [Arquitetura (English)](../architecture.md) · [Localização (English)](../localization.md) · [Extstream](https://github.com/Vyachean/extstream)

GitHub Releases é o único canal de distribuição. O fork e as traduções foram feitos com auxílio de IA. As traduções não passaram por revisão independente de falantes nativos; correções são bem-vindas.

[Transcode App Search](https://github.com/statyan/gnome-extension-transcode-searchapp) · [GPL-2.0](../../LICENSE) · [Updater GPL-3.0-only](../../LICENSE.updater) · [XKB copyright](../../XKB-COPYRIGHT) · [Authors](../../AUTHORS.md)
