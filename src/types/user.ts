// A palavra-chave `export` permite que esta interface seja importada por outros arquivos do projeto.
// Uma interface descreve o formato de um objeto: ela define quais propriedades existem e seus tipos.
export interface User {
    // `id` é o identificador único do usuário e `number` indica que o valor deve ser numérico.
    id: number;

    // `name` representa o nome do usuário; `string` indica que o valor deve ser um texto.
    name: string;

    // `email` representa o endereço de e-mail e também deve ser uma string.
    email: string;

    // `created_at` guarda a data de criação. `Date` é o tipo do TypeScript para datas.
    created_at: Date;
}

// Esta interface define os dados necessários para criar um novo usuário.
// Como não há `?` nas propriedades, `name` e `email` são obrigatórios.
export interface CreateUserInput {
    name: string;
    email: string;
}

// Esta interface define os dados que podem ser enviados ao atualizar um usuário.
// O símbolo `?` torna cada propriedade opcional: o desenvolvedor pode informar apenas uma delas.
export interface UpdateUserInput {
    name?: string;
    email?: string;
}