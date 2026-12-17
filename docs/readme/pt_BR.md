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

Execute os comandos como usuário do desktop, sem sudo. Desative o Transcode App Search original e o GNOME Fuzzy App Search, se instalados, e entre novamente na sessão: eles alteram a mesma busca.

Instale o [Extstream](https://github.com/Vyachean/extstream) 1.1.0 ou posterior (pule esta etapa se já estiver instalado). Com Homebrew:

```sh
brew tap vyachean/extstream https://github.com/Vyachean/extstream
brew install vyachean/extstream/extstream
extstream --version
```

Sem Homebrew, siga o [guia do Extstream](https://github.com/Vyachean/extstream/blob/v1.1.0/docs/user-guide.md). Depois, em uma sessão normal do GNOME Wayland:

```sh
extstream install https://github.com/Vyachean/gnome-extension-transcode-searchapp
```

Confira a fonte e escolha notificações (`y`, recomendado) ou entrega automática (`a`). Se a extensão já estiver instalada, siga as instruções de adoção. Após uma nova instalação, encerre a sessão, entre novamente e ative a extensão:

```sh
gnome-extensions enable transcode-appsearch@vyachean.github.io
```

## Preferências

```bash
gnome-extensions prefs transcode-appsearch@vyachean.github.io
```

As duas funções estão ativadas por padrão; as alterações são imediatas. A verificação de atualizações consulta o GitHub apenas quando solicitada e não instala nada.

## Atualização e remoção

O Extstream pode notificar sobre atualizações. Para verificar ou entregar uma atualização manualmente, escolha o comando adequado:

- `extstream check transcode-appsearch@vyachean.github.io`
- `extstream update transcode-appsearch@vyachean.github.io`

O GNOME aplica a atualização preparada na próxima inicialização do Shell. Nenhuma nova cópia de reversão é criada. Desinstalação, recuperação e migração do script antigo: [guia detalhado](../installation.md).

## Mais informações

[Instalação e recuperação (English)](../installation.md) · [Desenvolvimento (English)](../development.md) · [Arquitetura (English)](../architecture.md) · [Localização (English)](../localization.md) · [Extstream](https://github.com/Vyachean/extstream)

GitHub Releases é o único canal de distribuição. O fork e as traduções foram feitos com auxílio de IA. As traduções não passaram por revisão independente de falantes nativos; correções são bem-vindas.

[Transcode App Search](https://github.com/statyan/gnome-extension-transcode-searchapp) · [GPL-2.0](../../LICENSE) · [Updater GPL-3.0-only](../../LICENSE.updater) · [XKB copyright](../../XKB-COPYRIGHT) · [Authors](../../AUTHORS.md)
