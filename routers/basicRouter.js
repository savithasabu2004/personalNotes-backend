
const express = require('express');
const router = express.Router();
const fs = require('fs');

router.get('/files', (req, res) => {
    fs.readFile(__dirname + '/../files.json', 'utf8', (err, data) => {
        if (err) {
            return res.status(500).json({ error: 'Error reading file' });
        }

        res.json(JSON.parse(data));
    });
});

router.get('/notes/search', (req, res) => {
    const data = fs.readFileSync(__dirname + '/../files.json', 'utf8');
    const notes = JSON.parse(data);

    const search = (req.query.q || '').toLowerCase();

    const result = notes.filter((note) =>
        note.title.toLowerCase().includes(search) ||
        note.description.toLowerCase().includes(search) ||
        note.tags.some((tag) => tag.toLowerCase().includes(search))
    );

    res.json(result);
});

router.get('/notes/:id', (req, res) => {
    fs.readFile(__dirname + '/../files.json', 'utf8', (err, data) => {
        if (err) {
            return res.status(500).json({ error: 'Error reading file' });
        }

        const notes = JSON.parse(data);
        const id = Number(req.params.id);
        const note = notes.find((n) => n.id === id);

        if (!note) {
            return res.status(404).json({ error: 'Note not found' });
        }

        res.json(note);
    });
});

router.post('/notes', (req, res) => {
    let data;
    let parsedData;

    try {
        data = fs.readFileSync(__dirname + '/../files.json', 'utf8');
        parsedData = JSON.parse(data);
    } catch (error) {
        return res.status(500).json({ error: 'Error reading or parsing file' });
    }

    const notes = Array.isArray(parsedData) ? parsedData : [parsedData];

    const nextId = notes.reduce(
        (maxId, note) => Math.max(maxId, Number(note.id) || 0),
        0
    ) + 1;

    const newNote = {
        id: nextId,
        title: req.body.title,
        description: req.body.description,
        tags: req.body.tags,
        isPinned: false,
        isArchived: false
    };

    notes.push(newNote);

    fs.writeFileSync(
        __dirname + '/../files.json',
        JSON.stringify(notes, null, 2)
    );

    res.status(201).json(newNote);
});

router.put('/notes/:id', (req, res) => {
    const data = fs.readFileSync(__dirname + '/../files.json', 'utf8');
    const notes = JSON.parse(data);
    const id = Number(req.params.id);
    const note = notes.find((n) => n.id === id);

    if (!note) {
        return res.status(404).json({ error: 'Note not found' });
    }

    note.title = req.body.title;
    note.description = req.body.description;
    note.tags = req.body.tags;

    fs.writeFileSync(
        __dirname + '/../files.json',
        JSON.stringify(notes, null, 2)
    );

    res.json(note);
});


router.delete('/notes/:id', (req, res) => {
    const data = fs.readFileSync(__dirname + '/../files.json', 'utf8');
    const notes = JSON.parse(data);

    const id = Number(req.params.id);

    const note = notes.find((n) => n.id === id);

    if (!note) {
        return res.status(404).json({ error: 'Note not found' });
    }

    const updatedNotes = notes.filter((n) => n.id !== id);

    fs.writeFileSync(
        __dirname + '/../files.json',
        JSON.stringify(updatedNotes, null, 2)
    );

    res.json({ message: 'Note deleted successfully', note: note });
});

 
module.exports = router;
