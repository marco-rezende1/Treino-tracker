# Treino Tracker

App pessoal para registrar treinos de musculação e acompanhar a progressão.
Mobile-first, todos os dados ficam no `localStorage` do navegador.

## Rodar localmente

```bash
npm install
npm run dev
```

Abre em `http://localhost:3000`.

Para acessar do celular na mesma Wi-Fi:

```bash
npx next dev -H 0.0.0.0
```

E no celular, abrir `http://<IP-do-PC>:3000`.

## Deploy na Vercel

1. Criar um repositório no GitHub e dar push:

   ```bash
   git add .
   git commit -m "Initial version"
   git remote add origin git@github.com:<seu-usuario>/treino-tracker.git
   git push -u origin main
   ```

2. Entrar em [vercel.com](https://vercel.com) (login com GitHub).

3. **Add New Project** → importar o repositório → **Deploy**. Nenhuma configuração extra é necessária, a Vercel detecta Next.js automaticamente.

4. No celular, abrir a URL que a Vercel gerou (algo como `treino-tracker-xxx.vercel.app`) e:

   - **Android (Chrome):** menu → *Adicionar à tela inicial*
   - **iOS (Safari):** botão compartilhar → *Adicionar à Tela de Início*

   O ícone fica como um app nativo, abre em tela cheia sem barra do navegador.

## Backup dos dados

Como tudo fica no `localStorage`, trocar de navegador ou dispositivo = perder histórico.
Use o botão **Exportar** no final da aba Progresso para baixar um JSON e **Importar** em outro dispositivo.

## Stack

- Next.js 16 (App Router) · React 19 · TypeScript
- Tailwind CSS v4
- Chart.js · react-chartjs-2
- Sem backend, sem auth — pure client-side
