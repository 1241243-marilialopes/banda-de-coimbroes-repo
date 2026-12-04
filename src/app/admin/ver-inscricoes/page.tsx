import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { query } from '@/lib/db';
import DashboardLayout from '@/components/DashboardLayout';
import VerInscricoesClient from './VerInscricoesClient';

export const dynamic = 'force-dynamic';

export default async function AdminInscricoesPage() {
  const user = await getCurrentUser();

  if (!user || (user.cargo !== 0 && user.cargo !== 2)) {
    redirect('/');
  }

  let inscricoes: any[] = [];

  try {
    const rows: any = await query(
      `SELECT i.id_inscricao, i.nome, i.telemovel, i.numero_cc, i.nif, 
              i.data_nascimento, i.email, inst.nome_instrumento, g.genero
       FROM tb_inscricoes i
       LEFT JOIN tb_genero g ON i.genero_id = g.id_genero
       LEFT JOIN tb_instrumentos inst ON i.instrumento = inst.id_instrumento
       ORDER BY i.id_inscricao DESC`
    );

    inscricoes = (rows || []).map((r: any) => ({
      id_inscricao: r.id_inscricao,
      nome: r.nome,
      telemovel: r.telemovel ? String(r.telemovel) : '',
      numero_cc: r.numero_cc ? String(r.numero_cc) : '',
      nif: r.nif ? String(r.nif) : '',
      data_nascimento: r.data_nascimento
        ? r.data_nascimento instanceof Date
          ? r.data_nascimento.toISOString().slice(0, 10)
          : String(r.data_nascimento).slice(0, 10)
        : '',
      email: r.email,
      nome_instrumento: r.nome_instrumento || 'Geral',
      genero: r.genero || '—',
    }));
  } catch (err) {
    console.warn('Erro ao carregar inscrições:', err);
  }

  return (
    <DashboardLayout user={user} title="Aprovar Inscrições">
      <VerInscricoesClient initialInscricoes={inscricoes} />
    </DashboardLayout>
  );
}
