import java.util.Scanner;

public class Arrays {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);

        System.out.print("Enter number of rows: ");
        int rows = scanner.nextInt();

        System.out.print("Enter number of columns: ");
        int columns = scanner.nextInt();

        int[][] matrix = new int[rows][columns];

        System.out.println("Enter the matrix elements:");
        for (int row = 0; row < rows; row++) {
            for (int column = 0; column < columns; column++) {
                matrix[row][column] = scanner.nextInt();
            }
        }

        System.out.println("Transpose of the matrix:");
        for (int column = 0; column < columns; column++) {
            for (int row = 0; row < rows; row++) {
                System.out.print(matrix[row][column] + " ");
            }
            System.out.println();
        }

        scanner.close();
    }
}