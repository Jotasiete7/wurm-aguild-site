# Ficha de Infraestrutura — Wurm Nodle (`wurm-aguild-site`)

- **Papel no Ecossistema:** Portal Central (Hub de ferramentas e mural da A Guilda)
- **URL em Produção:** https://wurm-aguild-site.pages.dev (Cloudflare Pages)
- **Repositório GitHub:** https://github.com/Jotasiete7/wurm-aguild-site
- **Catálogo Mestre Local:** `D:\Projetos\CATALOGO_GERAL.md`

## Banco de Dados (Supabase)
- **Usa Supabase?** Sim (**Banco Compartilhado** com mais 7 projetos Wurm!)
- **Nome do Projeto no Painel:** `wurm-guild`
- **Project ID (`SUPABASE_PROJECT_REF`):** `gzhvqprdrtudyokhgxlj`
- **Endpoint API:** `https://gzhvqprdrtudyokhgxlj.supabase.co`
- **Conta / Organização Dona:** `jaimeengelmann@gmail.com` (Org: `jotasiete`)
- **Link Direto do Painel:** https://supabase.com/dashboard/project/gzhvqprdrtudyokhgxlj

### Tabelas & RPCs Usadas por este Projeto
- **Tabelas (`.from`):** `articles`, `badges` *(leitura widget)*, `gala_2026_votes`, `hub_admins`, `hub_feed`, `hub_photos`, `hub_poll_options`, `hub_poll_votes`, `hub_polls`, `hub_quotes`, `hub_settings`, `hub_system_status`, `resources`, `services`
- **RPCs (`.rpc`):** `cast_gala_2026_vote`, `vote_photo`, `vote_poll`
