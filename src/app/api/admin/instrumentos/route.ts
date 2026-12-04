import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { query, queryOne } from '@/lib/db';

export const dynamic = 'force-dynamic';

/**
 * Adiciona um novo instrumento musical (equivalente a adicionar_instrumentos.php).
 */
export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || (user.cargo !== 0 && user.cargo !== 2)) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 403 });
  }

  try {
    const { nome_instrumento } = await req.json();
    const cleanName = (nome_instrumento || '').trim();

    if (!cleanName) {
      return NextResponse.json({ error: 'O nome do instrumento é obrigatório.' }, { status: 400 });
    }

    const existing: any = await queryOne(
      'SELECT id_instrumento FROM tb_instrumentos WHERE LOWER(nome_instrumento) = LOWER(?)',
      [cleanName]
    );
    if (existing) {
      return NextResponse.json({ error: 'Este instrumento já se encontra registado.' }, { status: 400 });
    }

    const res: any = await query(
      'INSERT INTO tb_instrumentos (nome_instrumento) VALUES (?)',
      [cleanName]
    );

    return NextResponse.json({
      success: true,
      instrumento: { id_instrumento: res.insertId, nome_instrumento: cleanName },
      message: 'Instrumento adicionado com sucesso.',
    });
  } catch (err: any) {
    console.error('Erro ao adicionar instrumento:', err);
    return NextResponse.json({ error: err.message || 'Erro ao adicionar instrumento.' }, { status: 500 });
  }
}

/**
 * Atualiza o nome de um instrumento existente (equivalente a editarinstrumentos.php).
 */
export async function PUT(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || (user.cargo !== 0 && user.cargo !== 2)) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 403 });
  }

  try {
    const { id_instrumento, nome_instrumento } = await req.json();
    const cleanName = (nome_instrumento || '').trim();

    if (!id_instrumento || !cleanName) {
      return NextResponse.json({ error: 'ID e nome do instrumento são obrigatórios.' }, { status: 400 });
    }

    const existing: any = await queryOne(
      'SELECT id_instrumento FROM tb_instrumentos WHERE LOWER(nome_instrumento) = LOWER(?) AND id_instrumento != ?',
      [cleanName, id_instrumento]
    );
    if (existing) {
      return NextResponse.json({ error: 'Já existe outro instrumento com este nome.' }, { status: 400 });
    }

    await query(
      'UPDATE tb_instrumentos SET nome_instrumento = ? WHERE id_instrumento = ?',
      [cleanName, id_instrumento]
    );

    return NextResponse.json({
      success: true,
      message: 'Instrumento atualizado com sucesso.',
    });
  } catch (err: any) {
    console.error('Erro ao atualizar instrumento:', err);
    return NextResponse.json({ error: err.message || 'Erro ao atualizar instrumento.' }, { status: 500 });
  }
}

/**
 * Elimina um instrumento (equivalente a eliminar_instrumentos.php), bloqueando caso existam partituras associadas.
 */
export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || (user.cargo !== 0 && user.cargo !== 2)) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID inválido.' }, { status: 400 });
    }

    const usedInPartituras: any = await queryOne(
      'SELECT COUNT(*) as total FROM tb_partituras WHERE instrumento = ?',
      [id]
    );
    if (usedInPartituras && usedInPartituras.total > 0) {
      return NextResponse.json(
        { error: `Não é possível eliminar este instrumento porque existem ${usedInPartituras.total} partitura(s) associada(s).` },
        { status: 400 }
      );
    }

    await query('UPDATE tb_utilizadores SET instrumento = NULL WHERE instrumento = ?', [id]);
    await query('DELETE FROM tb_instrumentos WHERE id_instrumento = ?', [id]);

    return NextResponse.json({ success: true, message: 'Instrumento eliminado com sucesso.' });
  } catch (err: any) {
    console.error('Erro ao eliminar instrumento:', err);
    return NextResponse.json({ error: err.message || 'Erro ao eliminar instrumento.' }, { status: 500 });
  }
}
