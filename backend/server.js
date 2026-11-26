
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY
);

// PÁGINA INICIAL
app.get('/', (req, res) => {
    res.send('Sistema de Provas funcionando!');
});

// LISTAR QUESTÕES
app.get('/questoes', async (req, res) => {
    const { data, error } = await supabase
        .from('questoes')
        .select('*')
        .order('id', { ascending: false });

    if (error) {
        return res.status(500).json({ erro: error.message });
    }

    res.json(data);
});

// CADASTRAR QUESTÃO
app.post('/questoes', async (req, res) => {
    const {
        materia,
        prova,
        pergunta,
        alternativaA,
        alternativaB,
        alternativaC,
        alternativaD,
        alternativaE,
        gabarito,
        explicacao
    } = req.body;

    const { data, error } = await supabase
        .from('questoes')
        .insert([{
            materia,
            nome_prova: prova,
            pergunta,
            alternativa_a: alternativaA,
            alternativa_b: alternativaB,
            alternativa_c: alternativaC,
            alternativa_d: alternativaD,
            alternativa_e: alternativaE,
            resposta_correta: gabarito,
            gabarito,
            explicacao
        }])
        .select()
        .single();

    if (error) {
        return res.status(500).json({ erro: error.message });
    }

    res.status(201).json(data);
});

// EDITAR QUESTÃO
app.put('/questoes/:id', async (req, res) => {
    const {
        materia,
        prova,
        pergunta,
        alternativaA,
        alternativaB,
        alternativaC,
        alternativaD,
        alternativaE,
        gabarito,
        explicacao
    } = req.body;

    const { data, error } = await supabase
        .from('questoes')
        .update({
            materia,
            nome_prova: prova,
            pergunta,
            alternativa_a: alternativaA,
            alternativa_b: alternativaB,
            alternativa_c: alternativaC,
            alternativa_d: alternativaD,
            alternativa_e: alternativaE,
            resposta_correta: gabarito,
            gabarito,
            explicacao
        })
        .eq('id', req.params.id)
        .select()
        .single();

    if (error) {
        return res.status(500).json({ erro: error.message });
    }

    res.json(data);
});

// EXCLUIR QUESTÃO
app.delete('/questoes/:id', async (req, res) => {
    const { error } = await supabase
        .from('questoes')
        .delete()
        .eq('id', req.params.id);

    if (error) {
        return res.status(500).json({ erro: error.message });
    }

    res.json({ mensagem: 'Questão excluída!' });
});

if (require.main === module) {
    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
        console.log(`Servidor funcionando na porta ${PORT}`);
        console.log('Backend conectado ao Supabase!');
    });
}

module.exports = app;
