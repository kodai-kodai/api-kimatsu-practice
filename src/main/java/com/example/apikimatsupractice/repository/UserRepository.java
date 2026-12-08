package com.example.apikimatsupractice.repository;

import com.example.apikimatsupractice.dto.User;
import com.example.apikimatsupractice.mapper.UserMapper;
import org.springframework.stereotype.Repository;

@Repository
public class UserRepository {
    private final UserMapper userMapper;

    public UserRepository(UserMapper userMapper) {
        this.userMapper = userMapper;
    }

    public User selectUserByUsername(String username) {
        return userMapper.selectUserByUsername(username);
    }

    public void insertUser(String username, String password) {
        userMapper.insertUser(username, password);
    }
}
