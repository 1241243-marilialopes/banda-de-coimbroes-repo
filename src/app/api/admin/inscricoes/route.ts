import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { query, queryOne } from '@/lib/db';
import { sendMail } from '@/lib/email';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

/**
 * Aprova uma inscrição pendente: cria o utilizador (cargo 3 = Sócio), gera quotas anuais,
 * envia email para definição de password e remove o registo de tb_inscricoes.
 */
export async function POST(req: NextRequest) {
  const admin = await getCurrentUser();
  if (!admin || (admin.cargo !== 0 && admin.cargo !== 2)) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 403 });
  }

  try {
    const { id_inscricao } = await req.json();
    if (!id_inscricao) {
      return NextResponse.json({ error: 'ID da inscrição inválido.' }, { status: 400 });
    }

    const inscricao: any = await queryOne(
      'SELECT * FROM tb_inscricoes WHERE id_inscricao = ?',
      [id_inscricao]
    );

    if (!inscricao) {
      return NextResponse.json({ error: 'Inscrição não encontrada.' }, { status: 404 });
    }

    // Verificar se já existe um utilizador com o mesmo email
    const existingEmail: any = await queryOne(
      'SELECT id_utilizador FROM tb_utilizadores WHERE email = ?',
      [inscricao.email]
    );
    if (existingEmail) {
      return NextResponse.json(
        { error: 'Já existe um utilizador registado com este endereço de e-mail.' },
        { status: 400 }
      );
    }

    // Calcular próximo número de sócio disponível
    const maxRow: any = await queryOne(
      'SELECT COALESCE(MAX(numero_socio), 0) AS max_num FROM tb_utilizadores'
    );
    const nextNumSocio = Number(maxRow?.max_num || 0) + 1;

    // Carregar foto padrão
    let fotoBuffer: Buffer | null = null;
    try {
      const defaultFotoPath = path.join(process.cwd(), 'assets', 'img', 'utilizador.jpg');
      if (fs.existsSync(defaultFotoPath)) {
        fotoBuffer = fs.readFileSync(defaultFotoPath);
      }
    } catch {
      // ignora se não existir
    }

    const res: any = await query(
      `INSERT INTO tb_utilizadores 
       (nome_utilizador, foto_perfil, nome_foto, telemovel, numero_cc, nif, data_nascimento, email, instrumento, genero_id, cargo_id, numero_socio, tipo_socio)
       VALUES (?, ?, 'utilizador.jpg', ?, ?, ?, ?, ?, ?, ?, 3, ?, 1)`,
      [
        inscricao.nome,
        fotoBuffer,
        inscricao.telemovel || null,
        inscricao.numero_cc || null,
        inscricao.nif || null,
        inscricao.data_nascimento || null,
        inscricao.email,
        inscricao.instrumento || null,
        inscricao.genero_id || null,
        nextNumSocio,
      ]
    );

    const newUserId = res.insertId;

    // Criar linhas de quotas para todos os anos registados em tb_ano
    const anos: any = await query('SELECT id_ano FROM tb_ano');
    for (const a of anos) {
      await query(
        `INSERT INTO tb_cota_mes 
         (socio_id, ano, janeiro, fevereiro, marco, abril, maio, junho, julho, agosto, setembro, outubro, novembro, dezembro, ano_completo)
         VALUES (?, ?, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0)`,
        [newUserId, a.id_ano]
      );
    }

    // Enviar e-mail ao novo sócio para definir a password
    const origin = req.headers.get('origin') || 'http://localhost:3000';
    const defineUrl = `${origin}/definir-password?id=${newUserId}`;

    try {
      await sendMail({
        to: inscricao.email,
        subject: 'Inscrição Aprovada - Definir Password | Banda de Coimbrões',
        html: `
          <div style="font-family: sans-serif; color: #171717; line-height: 1.6;">
            <h2>Olá, ${inscricao.nome}!</h2>
            <p>A tua inscrição na <strong>Sociedade Musical 1º de Agosto (Banda de Coimbrões)</strong> foi aceite!</p>
            <p>O teu número de sócio atribuído é <strong>#${nextNumSocio}</strong>.</p>
            <p>Já podes definir a tua palavra-passe de acesso clicando no botão abaixo:</p>
            <p style="margin: 24px 0;">
              <a href="${defineUrl}" style="background-color: #dc2626; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold;">
                Definir Palavra-passe
              </a>
            </p>
            <p>Ou copia este link para o teu navegador: <br/><a href="${defineUrl}">${defineUrl}</a></p>
            <br/>
            <p>Os melhores cumprimentos,<br/><strong>A Direção da Sociedade Musical 1º de Agosto</strong></p>
            <p><img style="height: 90px; width: auto;" src="cid:logo" alt="Logo" /></p>
          </div>
        `,
      });
    } catch (mailErr) {
      console.warn('Utilizador criado, mas falhou envio de e-mail:', mailErr);
    }

    // Remover candidatura da tabela tb_inscricoes
    await query('DELETE FROM tb_inscricoes WHERE id_inscricao = ?', [id_inscricao]);

    return NextResponse.json({
      success: true,
      message: `Inscrição de ${inscricao.nome} aprovada! Sócio #${nextNumSocio} criado.`,
      id_utilizador: newUserId,
    });
  } catch (err: any) {
    console.error('Erro ao aprovar inscrição:', err);
    return NextResponse.json({ error: err.message || 'Erro interno ao aprovar inscrição.' }, { status: 500 });
  }
}

/**
 * Elimina/rejeita uma inscrição pendente.
 */
export async function DELETE(req: NextRequest) {
  const admin = await getCurrentUser();
  if (!admin || (admin.cargo !== 0 && admin.cargo !== 2)) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID inválido.' }, { status: 400 });
    }

    await query('DELETE FROM tb_inscricoes WHERE id_inscricao = ?', [id]);
    return NextResponse.json({ success: true, message: 'Inscrição eliminada com sucesso.' });
  } catch (err: any) {
    console.error('Erro ao eliminar inscrição:', err);
    return NextResponse.json({ error: err.message || 'Erro ao eliminar.' }, { status: 500 });
  }
}
