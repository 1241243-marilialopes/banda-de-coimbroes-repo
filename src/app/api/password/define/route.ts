import { NextRequest, NextResponse } from 'next/server';
import { hashPassword } from '@/lib/auth';
import { query, queryOne } from '@/lib/db';

export const dynamic = 'force-dynamic';

/**
 * Permite definir a primeira password para um utilizador recém-aprovado (equivalente a defenir_pass_uti.php).
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ valid: false, error: 'Link inválido.' }, { status: 400 });
  }

  try {
    const user: any = await queryOne(
      'SELECT id_utilizador, nome_utilizador, senha FROM tb_utilizadores WHERE id_utilizador = ?',
      [id]
    );

    if (!user) {
      return NextResponse.json({ valid: false, error: 'Utilizador não encontrado.' }, { status: 404 });
    }

    if (user.senha && user.senha.trim() !== '') {
      return NextResponse.json({
        valid: false,
        alreadyDefined: true,
        error: 'A palavra-passe desta conta já foi definida anteriormente. Utilize a opção de recuperação de palavra-passe no login.',
      });
    }

    return NextResponse.json({ valid: true, nome: user.nome_utilizador });
  } catch (err: any) {
    return NextResponse.json({ valid: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { id, senha, confirmarSenha } = await req.json();

    if (!id || !senha || !confirmarSenha) {
      return NextResponse.json({ error: 'Preencha todos os campos.' }, { status: 400 });
    }

    if (senha.length < 8) {
      return NextResponse.json({ error: 'A palavra-passe deve ter pelo menos 8 caracteres.' }, { status: 400 });
    }

    if (senha !== confirmarSenha) {
      return NextResponse.json({ error: 'As palavras-passe não coincidem.' }, { status: 400 });
    }

    const user: any = await queryOne(
      'SELECT id_utilizador, senha FROM tb_utilizadores WHERE id_utilizador = ?',
      [id]
    );

    if (!user) {
      return NextResponse.json({ error: 'Utilizador não encontrado.' }, { status: 404 });
    }

    if (user.senha && user.senha.trim() !== '') {
      return NextResponse.json(
        { error: 'A palavra-passe já foi definida anteriormente.' },
        { status: 400 }
      );
    }

    const hashed = await hashPassword(senha);
    await query('UPDATE tb_utilizadores SET senha = ? WHERE id_utilizador = ?', [hashed, id]);

    return NextResponse.json({ success: true, message: 'Palavra-passe definida com sucesso! Já pode iniciar sessão.' });
  } catch (err: any) {
    console.error('Erro ao definir password:', err);
    return NextResponse.json({ error: err.message || 'Erro interno.' }, { status: 500 });
  }
}
